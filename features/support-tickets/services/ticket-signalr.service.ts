/**
 * Ticket SignalR Service Extension
 * Extends the existing SignalR service with ticket-specific methods
 * This is a separate service to avoid modifying the existing signalr-service.ts
 */
import * as signalR from "@microsoft/signalr";

import { logSignalREvent } from "@/lib/signalr-logger";
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";

import type {
  JoinedTicketResponse,
  MessageDeletedResponse,
  MessageSeenResponse,
  PongResponse,
  SignalRConnectionState,
  TicketErrorResponse,
  TicketHistoryResponse,
  TicketMessageResponse,
  TicketTypingIndicatorResponse,
} from "../types/ticket-signalr";

type EventHandler<T> = (data: T) => void;

/**
 * Dedicated SignalR service for support tickets
 * Uses the same connection infrastructure but with ticket-specific groups and events
 */
export class TicketSignalRService {
  private connection: signalR.HubConnection | null = null;
  private connectPromise: Promise<void> | null = null;
  private hubUrl: string;
  private currentTicketId: number | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private pendingDisconnectTimer: ReturnType<typeof setTimeout> | null = null;

  // Event handlers storage
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private eventHandlers: Map<string, Set<EventHandler<any>>> = new Map();

  constructor(apiUrl?: string) {
    // Fail fast if the API URL is not configured — silently falling back to
    // localhost in production would produce a confusing network error.
    const baseUrl = apiUrl ?? process.env.NEXT_PUBLIC_API_URL;
    if (!baseUrl) {
      throw new Error("NEXT_PUBLIC_API_URL is required for the ticket SignalR service");
    }
    const cleanBaseUrl = baseUrl.replace(/\/api\/?$/, "");
    this.hubUrl = `${cleanBaseUrl}/hubs/tickets`;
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
      this.emitEvent("connectionStateChanged", "Connected");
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

      this.emitEvent("connectionStateChanged", "Connecting");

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
          timeout: 120000, // 2 minutes
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
              return null; // Stop reconnecting
            }
            // Exponential backoff: 1s, 2s, 4s, 8s, 16s, max 60s
            const delay = Math.min(1000 * Math.pow(2, retryContext.previousRetryCount), 60000);
            return delay;
          },
        })
        .withServerTimeout(120000) // 2 minutes
        .withKeepAliveInterval(60000) // 1 minute
        .configureLogging(signalR.LogLevel.Information)
        .build();

      this.setupConnectionHandlers();
      this.setupEventHandlers();

      await this.connection.start();

      this.reconnectAttempts = 0;

      this.emitEvent("connectionStateChanged", "Connected");
    } catch (error) {
      console.error("❌ Ticket SignalR connection error:", error);
      console.error("   Hub URL was:", this.hubUrl);
      this.connection = null;
      this.emitEvent("connectionStateChanged", "Disconnected");
      throw error;
    }
  }

  /**
   * Schedule a delayed disconnect - can be cancelled by a subsequent connect() call.
   */
  scheduleDisconnect(delayMs = 100): void {
    if (this.currentTicketId) {
      this.leaveTicket(this.currentTicketId).catch(console.error);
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
      if (this.currentTicketId) {
        await this.leaveTicket(this.currentTicketId);
      }

      await this.connection.stop();
      this.connection = null;
      this.currentTicketId = null;

      this.emitEvent("connectionStateChanged", "Disconnected");
    } catch (error) {
      console.error("Ticket SignalR disconnect error:", error);
    }
  }

  /**
   * Join a ticket room
   */
  async joinTicket(ticketId: number): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error("Ticket SignalR connection not established");
    }

    // Auto-leave current ticket before joining new one
    if (this.currentTicketId && this.currentTicketId !== ticketId) {
      await this.leaveTicket(this.currentTicketId);
    }

    try {
      await this.connection.invoke("JoinTicket", ticketId);
      this.currentTicketId = ticketId;
    } catch (error) {
      console.error("Failed to join ticket:", error);
      throw error;
    }
  }

  /**
   * Leave a ticket room
   */
  async leaveTicket(ticketId: number): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      return;
    }

    try {
      await this.connection.invoke("LeaveTicket", ticketId);
      if (this.currentTicketId === ticketId) {
        this.currentTicketId = null;
      }
    } catch (error) {
      console.error("Failed to leave ticket:", error);
    }
  }

  /**
   * Send a message to the current ticket
   */
  async sendMessage(ticketId: number, message: string): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error("Ticket SignalR connection not established");
    }

    try {
      await this.connection.invoke("SendMessage", ticketId, message);
    } catch (error) {
      console.error("Failed to send ticket message:", error);
      throw error;
    }
  }

  /**
   * Update typing indicator
   */
  async setTyping(ticketId: number, isTyping: boolean): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      return;
    }

    try {
      await this.connection.invoke("Typing", ticketId, isTyping);
    } catch (error) {
      console.error("Failed to update typing status:", error);
    }
  }

  /**
   * Mark a message as seen
   */
  async markMessageAsSeen(messageId: number): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      return;
    }

    try {
      await this.connection.invoke("MarkMessageAsSeen", messageId);
    } catch (error) {
      console.error("Failed to mark message as seen:", error);
    }
  }

  /**
   * Delete a message
   */
  async deleteMessage(messageId: number): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error("Ticket SignalR connection not established");
    }

    try {
      await this.connection.invoke("DeleteMessage", messageId);
    } catch (error) {
      console.error("Failed to delete message:", error);
      throw error;
    }
  }

  /**
   * Get ticket history (paginated)
   */
  async getTicketHistory(ticketId: number, page: number, pageSize: number): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error("Ticket SignalR connection not established");
    }

    try {
      await this.connection.invoke("GetTicketHistory", ticketId, page, pageSize);
    } catch (error) {
      console.error("Failed to get ticket history:", error);
      throw error;
    }
  }

  /**
   * Send ping to keep connection alive
   */
  async ping(): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      return;
    }

    try {
      await this.connection.invoke("Ping");
    } catch (error) {
      console.error("Failed to send ping:", error);
    }
  }

  /**
   * Setup connection lifecycle handlers
   */
  private setupConnectionHandlers(): void {
    if (!this.connection) return;

    this.connection.onreconnecting(() => {
      this.reconnectAttempts++;
      this.emitEvent("connectionStateChanged", "Reconnecting");
    });

    this.connection.onreconnected(() => {
      this.reconnectAttempts = 0;
      this.emitEvent("connectionStateChanged", "Connected");

      // Rejoin ticket if we were in one
      if (this.currentTicketId) {
        this.joinTicket(this.currentTicketId).catch(console.error);
      }
    });

    this.connection.onclose(() => {
      this.emitEvent("connectionStateChanged", "Disconnected");
    });
  }

  /**
   * Setup SignalR event handlers
   */
  private setupEventHandlers(): void {
    if (!this.connection) return;

    // New message received
    this.connection.on("ReceiveMessage", (data: TicketMessageResponse) => {
      this.emitEvent("ticketMessageReceived", data);
    });

    // Message seen/read receipt
    this.connection.on("MessageSeen", (data: MessageSeenResponse) => {
      this.emitEvent("ticketMessageSeen", data);
    });

    // Message deleted
    this.connection.on("MessageDeleted", (data: MessageDeletedResponse) => {
      this.emitEvent("ticketMessageDeleted", data);
    });

    // Typing indicator
    this.connection.on("TypingIndicator", (data: TicketTypingIndicatorResponse) => {
      this.emitEvent("ticketTypingIndicator", data);
    });

    // Ticket history loaded
    this.connection.on("TicketHistory", (data: TicketHistoryResponse) => {
      this.emitEvent("ticketHistoryLoaded", data);
    });

    // Joined ticket confirmation
    this.connection.on("JoinedTicket", (data: JoinedTicketResponse) => {
      this.emitEvent("ticketJoined", data);
    });

    // Error events
    this.connection.on("Error", (data: TicketErrorResponse) => {
      this.emitEvent("ticketError", data);
    });

    // Ping response
    this.connection.on("Pong", (data: PongResponse) => {
      this.emitEvent("ticketPong", data);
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
  getConnectionState(): SignalRConnectionState {
    if (!this.connection) {
      return "Disconnected";
    }

    switch (this.connection.state) {
      case signalR.HubConnectionState.Connected:
        return "Connected";
      case signalR.HubConnectionState.Connecting:
        return "Connecting";
      case signalR.HubConnectionState.Reconnecting:
        return "Reconnecting";
      case signalR.HubConnectionState.Disconnecting:
        return "Disconnecting";
      case signalR.HubConnectionState.Disconnected:
      default:
        return "Disconnected";
    }
  }

  /**
   * Get current ticket ID
   */
  getCurrentTicketId(): number | null {
    return this.currentTicketId;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }
}

// Singleton instance
let ticketSignalRServiceInstance: TicketSignalRService | null = null;

export function getTicketSignalRService(apiUrl?: string): TicketSignalRService {
  if (!ticketSignalRServiceInstance) {
    ticketSignalRServiceInstance = new TicketSignalRService(apiUrl);
  }
  return ticketSignalRServiceInstance;
}

export function resetTicketSignalRService(): void {
  if (ticketSignalRServiceInstance) {
    const instance = ticketSignalRServiceInstance;
    ticketSignalRServiceInstance = null;
    instance.disconnect().catch(console.error);
  }
}
