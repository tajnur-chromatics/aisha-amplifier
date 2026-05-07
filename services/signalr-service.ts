import * as signalR from "@microsoft/signalr";
import { toast } from "sonner";

import { logSignalREvent } from "@/lib/signalr-logger";
import type {
  AgentCompleteResponse,
  AgentErrorResponse,
  AgentProgressStep,
  AgentStreamTokenResponse,
  ContentReadyResponse,
  ConversationEventResponse,
  ErrorResponse,
  GenerationFailedResponse,
  GenerationProgressResponse,
  MessageReceivedResponse,
  ProgressUpdateResponse,
  TypingIndicatorResponse,
} from "@/types/aisha-chat";
import { ConnectionState } from "@/types/aisha-chat";
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";

type EventHandler<T> = (data: T) => void;

export class SignalRService {
  private connection: signalR.HubConnection | null = null;
  private connectPromise: Promise<void> | null = null;
  private hubUrl: string;
  private currentConversationId: number | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private pendingDisconnectTimer: ReturnType<typeof setTimeout> | null = null;

  // Event handlers storage
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private eventHandlers: Map<string, Set<EventHandler<any>>> = new Map();

  constructor(apiUrl?: string) {
    // Get base URL and remove /api suffix if present (SignalR hubs are at root level)
    const baseUrl = apiUrl || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5262";
    const cleanBaseUrl = baseUrl.replace(/\/api\/?$/, "");
    this.hubUrl = `${cleanBaseUrl}/hubs/bento`;
  }

  /**
   * Initialize SignalR connection with JWT authentication.
   * Idempotent - deduplicates concurrent calls and reuses in-flight connection attempts.
   */
  async connect(): Promise<void> {
    // Cancel any pending disconnect from a previous provider unmount
    if (this.pendingDisconnectTimer) {
      clearTimeout(this.pendingDisconnectTimer);
      this.pendingDisconnectTimer = null;
    }

    // Already connected - just sync UI state
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      this.emitEvent("connectionStateChanged", ConnectionState.CONNECTED);
      return;
    }

    // Connection attempt already in-flight - reuse it
    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.connectPromise = this.doConnect();
    try {
      await this.connectPromise;
    } finally {
      this.connectPromise = null;
    }
  }

  private async doConnect(): Promise<void> {
    try {
      // Clean up stale connection object (disconnected but not nulled)
      if (this.connection && this.connection.state === signalR.HubConnectionState.Disconnected) {
        this.connection = null;
      }

      // If connection exists in a non-disconnected state, wait for it
      if (this.connection) {
        this.emitEvent("connectionStateChanged", this.getConnectionState());
        return;
      }

      this.emitEvent("connectionStateChanged", ConnectionState.CONNECTING);

      if (!ManageAuthToken.getToken()) {
        throw new Error("No authentication token found");
      }

      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(this.hubUrl, {
          accessTokenFactory: () => {
            return ManageAuthToken.getToken()?.replace("Bearer ", "") || "";
          },
          skipNegotiation: false,
          transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.ServerSentEvents,
          // Increase timeouts to 4x defaults
          // Default serverTimeoutInMilliseconds: 30000ms (30s) -> 120000ms (120s)
          // Default keepAliveIntervalInMilliseconds: 15000ms (15s) -> 60000ms (60s)
          timeout: 120000, // 2 minutes (4x default 30s)
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
              return null; // Stop reconnecting
            }
            // Exponential backoff: 0s, 2s, 10s, 30s, 60s
            const delay = Math.min(1000 * Math.pow(2, retryContext.previousRetryCount), 60000);
            return delay;
          },
        })
        .withServerTimeout(120000) // 2 minutes (4x default 30s)
        .withKeepAliveInterval(60000) // 1 minute (4x default 15s)
        .configureLogging(signalR.LogLevel.Information)
        .build();

      this.setupConnectionHandlers();
      this.setupEventHandlers();

      await this.connection.start();

      this.reconnectAttempts = 0;

      this.emitEvent("connectionStateChanged", ConnectionState.CONNECTED);
    } catch (error) {
      console.error("❌ SignalR connection error:", error);
      console.error("   Hub URL was:", this.hubUrl);
      console.error("   Error details:", {
        name: error instanceof Error ? error.name : "Unknown",
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      this.connection = null;
      this.emitEvent("connectionStateChanged", ConnectionState.DISCONNECTED);
      throw error;
    }
  }

  /**
   * Schedule a delayed disconnect - can be cancelled by a subsequent connect() call.
   * Used by providers that unmount/remount on route changes to avoid killing
   * the singleton connection during transitions.
   */
  scheduleDisconnect(delayMs = 100): void {
    // Leave current conversation immediately so the server stops sending events,
    // even if the actual disconnect gets cancelled by a subsequent connect()
    if (this.currentConversationId) {
      this.leaveConversation(this.currentConversationId).catch(console.error);
    }

    if (this.pendingDisconnectTimer) {
      clearTimeout(this.pendingDisconnectTimer);
    }
    this.pendingDisconnectTimer = setTimeout(() => {
      this.pendingDisconnectTimer = null;
      this.disconnect().catch(console.error);
    }, delayMs);
  }

  /**
   * Disconnect from SignalR hub
   */
  async disconnect(): Promise<void> {
    if (!this.connection) {
      return;
    }

    try {
      if (this.currentConversationId) {
        await this.leaveConversation(this.currentConversationId);
      }

      await this.connection.stop();
      this.connection = null;
      this.currentConversationId = null;

      this.emitEvent("connectionStateChanged", ConnectionState.DISCONNECTED);
    } catch (error) {
      console.error("SignalR disconnect error:", error);
    }
  }

  /**
   * Join a conversation room
   */
  async joinConversation(conversationId: number): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error("SignalR connection not established");
    }

    // Auto-leave current conversation before joining new one
    if (this.currentConversationId && this.currentConversationId !== conversationId) {
      await this.leaveConversation(this.currentConversationId);
    }

    try {
      await this.connection.invoke("JoinConversation", conversationId);
      this.currentConversationId = conversationId;
    } catch (error) {
      console.error("Failed to join conversation:", error);
      throw error;
    }
  }

  /**
   * Leave a conversation room
   */
  async leaveConversation(conversationId: number): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      return;
    }

    try {
      await this.connection.invoke("LeaveConversation", conversationId);
      if (this.currentConversationId === conversationId) {
        this.currentConversationId = null;
      }
    } catch (error) {
      console.error("Failed to leave conversation:", error);
    }
  }

  /**
   * Send a message to the current conversation
   */
  async sendMessage(conversationId: number, message: string): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error("SignalR connection not established");
    }

    try {
      await this.connection.invoke("SendMessage", conversationId, message);
    } catch (error) {
      console.error("Failed to send message:", error);
      toast.error("Failed to send message. Please try again.");
      throw error;
    }
  }

  /**
   * Regenerate an AI response for a specific message
   */
  async regenerateResponse(conversationId: number, messageId: number): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error("SignalR connection not established");
    }

    try {
      console.log("🔄 RegenerateResponse invoked:", { conversationId, messageId });
      await this.connection.invoke("RegenerateResponse", conversationId, messageId);
    } catch (error) {
      console.error("Failed to regenerate response:", error);
      toast.error("Failed to regenerate response. Please try again.");
      throw error;
    }
  }

  /**
   * Cancel an ongoing content generation
   */
  async cancelGeneration(
    conversationId: number,
    messageId: number,
  ): Promise<{ conversationId: number; messageId: number; message: string }> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error("SignalR connection not established");
    }

    try {
      console.log("🛑 CancelGeneration invoked:", { conversationId, messageId });
      const response = await this.connection.invoke("CancelGeneration", conversationId, messageId);
      console.log("🛑 CancelGeneration response:", response);
      return response;
    } catch (error) {
      console.error("Failed to cancel generation:", error);
      toast.error("Failed to cancel generation. Please try again.");
      throw error;
    }
  }

  /**
   * Setup connection lifecycle handlers
   */
  private setupConnectionHandlers(): void {
    if (!this.connection) return;

    this.connection.onreconnecting(() => {
      this.reconnectAttempts++;
      this.emitEvent("connectionStateChanged", ConnectionState.RECONNECTING);
    });

    this.connection.onreconnected(() => {
      this.reconnectAttempts = 0;
      this.emitEvent("connectionStateChanged", ConnectionState.CONNECTED);

      // Rejoin conversation if we were in one
      if (this.currentConversationId) {
        this.joinConversation(this.currentConversationId).catch(console.error);
      }
    });

    this.connection.onclose(() => {
      this.emitEvent("connectionStateChanged", ConnectionState.DISCONNECTED);
    });
  }

  /**
   * Setup SignalR event handlers
   */
  private setupEventHandlers(): void {
    if (!this.connection) return;

    // NOTE: Backend sends "messagereceived" with { conversationId, status } payload,
    // which doesn't match MessageReceivedResponse. Messages arrive via agentStreamToken
    // + contentReady instead. Using "OnMessageReceived" intentionally to keep this as a
    // no-op until backend aligns the payload with the expected DTO.
    this.connection.on("OnMessageReceived", (response: MessageReceivedResponse) => {
      this.emitEvent("messageReceived", response);
    });

    // Content generation completed
    this.connection.on("OnContentReady", (data: ContentReadyResponse) => {
      this.emitEvent("contentReady", data);
    });

    // Content generation failed
    this.connection.on("OnGenerationFailed", (data: GenerationFailedResponse) => {
      this.emitEvent("generationFailed", data);
    });

    // Content generation cancelled
    this.connection.on("OnGenerationCancelled", (data: { messageId: number; message: string }) => {
      console.log("🛑 OnGenerationCancelled received:", data);
      this.emitEvent("generationCancelled", data);
    });

    // Typing indicator
    this.connection.on("TypingIndicator", (data: TypingIndicatorResponse) => {
      this.emitEvent("typingIndicator", data);
    });

    // Progress Update
    this.connection.on("ProgressUpdate", (data: ProgressUpdateResponse) => {
      this.emitEvent("progressUpdate", data);
    });

    // Error event
    this.connection.on("Error", (error: ErrorResponse) => {
      this.emitEvent("error", error);
    });

    // Joined conversation confirmation
    this.connection.on("JoinedConversation", (data: ConversationEventResponse) => {
      this.emitEvent("joinedConversation", data);
    });

    // Left conversation confirmation
    this.connection.on("LeftConversation", (data: ConversationEventResponse) => {
      this.emitEvent("leftConversation", data);
    });

    // Agent progress (step-by-step execution updates)
    this.connection.on("AgentProgress", (data: AgentProgressStep) => {
      this.emitEvent("agentProgress", data);
    });

    // Agent execution complete
    this.connection.on("AgentComplete", (data: AgentCompleteResponse) => {
      this.emitEvent("agentComplete", data);
    });

    // Agent execution error
    this.connection.on("AgentError", (data: AgentErrorResponse) => {
      this.emitEvent("agentError", data);
    });

    // Agent streaming tokens (token-by-token response)
    this.connection.on("AgentStreamToken", (data: AgentStreamTokenResponse) => {
      this.emitEvent("agentStreamToken", data);
    });

    // Generation progress updates
    this.connection.on("OnGenerationProgress", (data: GenerationProgressResponse) => {
      this.emitEvent("generationProgress", data);
    });
  }

  /**
   * Subscribe to events
   */
  on<T>(eventName: string, handler: EventHandler<T>): () => void {
    if (!this.eventHandlers.has(eventName)) {
      this.eventHandlers.set(eventName, new Set());
    }

    this.eventHandlers.get(eventName)!.add(handler);

    // Return unsubscribe function
    return () => {
      const handlers = this.eventHandlers.get(eventName);
      if (handlers) {
        handlers.delete(handler);
      }
    };
  }

  /**
   * Emit events to subscribed handlers
   */
  private emitEvent<T>(eventName: string, data: T): void {
    logSignalREvent(eventName, data);
    const handlers = this.eventHandlers.get(eventName);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error in event handler for ${eventName}:`, error);
        }
      });
    }
  }

  /**
   * Get current connection state
   */
  getConnectionState(): ConnectionState {
    if (!this.connection) {
      return ConnectionState.DISCONNECTED;
    }

    switch (this.connection.state) {
      case signalR.HubConnectionState.Connected:
        return ConnectionState.CONNECTED;
      case signalR.HubConnectionState.Connecting:
        return ConnectionState.CONNECTING;
      case signalR.HubConnectionState.Reconnecting:
        return ConnectionState.RECONNECTING;
      case signalR.HubConnectionState.Disconnecting:
        return ConnectionState.DISCONNECTING;
      case signalR.HubConnectionState.Disconnected:
      default:
        return ConnectionState.DISCONNECTED;
    }
  }

  /**
   * Get current conversation ID
   */
  getCurrentConversationId(): number | null {
    return this.currentConversationId;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }
}

// Singleton instance
let signalRServiceInstance: SignalRService | null = null;

export function getSignalRService(apiUrl?: string): SignalRService {
  if (!signalRServiceInstance) {
    signalRServiceInstance = new SignalRService(apiUrl);
  }
  return signalRServiceInstance;
}

export function resetSignalRService(): void {
  if (signalRServiceInstance) {
    signalRServiceInstance.disconnect().catch(console.error);
    signalRServiceInstance = null;
  }
}
