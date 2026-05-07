import { ConnectionState } from "@/types/aisha-chat";

type EventHandler<T = unknown> = (data: T) => void;

/**
 * Mock SignalR service for testing. Replaces the real SignalRService singleton.
 *
 * Usage:
 *   const mock = new MockSignalRService();
 *   vi.mocked(getSignalRService).mockReturnValue(mock as unknown as SignalRService);
 *   mock.emit("messageReceived", createMessageReceivedResponse({ conversationId: 42 }));
 */
export class MockSignalRService {
  // Track all method calls for assertions
  calls = {
    connect: [] as unknown[][],
    disconnect: [] as unknown[][],
    joinConversation: [] as number[],
    leaveConversation: [] as number[],
    sendMessage: [] as Array<{ conversationId: number; message: string }>,
    regenerateResponse: [] as Array<{ conversationId: number; messageId: number }>,
    cancelGeneration: [] as Array<{ conversationId: number; messageId: number }>,
  };

  private eventHandlers: Map<string, Set<EventHandler>> = new Map();
  private connectionState: ConnectionState = ConnectionState.DISCONNECTED;

  async connect(): Promise<void> {
    this.calls.connect.push([]);
    this.connectionState = ConnectionState.CONNECTED;
    this.emit("connectionStateChanged", ConnectionState.CONNECTED);
  }

  async disconnect(): Promise<void> {
    this.calls.disconnect.push([]);
    this.connectionState = ConnectionState.DISCONNECTED;
    this.emit("connectionStateChanged", ConnectionState.DISCONNECTED);
  }

  async joinConversation(conversationId: number): Promise<void> {
    this.calls.joinConversation.push(conversationId);
  }

  async leaveConversation(conversationId: number): Promise<void> {
    this.calls.leaveConversation.push(conversationId);
  }

  async sendMessage(conversationId: number, message: string): Promise<void> {
    this.calls.sendMessage.push({ conversationId, message });
  }

  async regenerateResponse(conversationId: number, messageId: number): Promise<void> {
    this.calls.regenerateResponse.push({ conversationId, messageId });
  }

  async cancelGeneration(
    conversationId: number,
    messageId: number,
  ): Promise<{ conversationId: number; messageId: number; message: string }> {
    this.calls.cancelGeneration.push({ conversationId, messageId });
    return { conversationId, messageId, message: "Cancelled" };
  }

  on<T>(eventName: string, handler: EventHandler<T>): () => void {
    if (!this.eventHandlers.has(eventName)) {
      this.eventHandlers.set(eventName, new Set());
    }
    this.eventHandlers.get(eventName)!.add(handler as EventHandler);

    return () => {
      this.eventHandlers.get(eventName)?.delete(handler as EventHandler);
    };
  }

  /**
   * Simulate a server event. Calls all registered handlers for the event.
   */
  emit<T>(eventName: string, data: T): void {
    const handlers = this.eventHandlers.get(eventName);
    if (handlers) {
      handlers.forEach((handler) => handler(data));
    }
  }

  getConnectionState(): ConnectionState {
    return this.connectionState;
  }

  getCurrentConversationId(): number | null {
    return this.calls.joinConversation[this.calls.joinConversation.length - 1] ?? null;
  }

  isConnected(): boolean {
    return this.connectionState === ConnectionState.CONNECTED;
  }

  /**
   * Set connection state directly (for testing reconnection scenarios).
   */
  setConnectionState(state: ConnectionState): void {
    this.connectionState = state;
    this.emit("connectionStateChanged", state);
  }

  /**
   * Reset all tracked calls and handlers.
   */
  reset(): void {
    this.calls = {
      connect: [],
      disconnect: [],
      joinConversation: [],
      leaveConversation: [],
      sendMessage: [],
      regenerateResponse: [],
      cancelGeneration: [],
    };
    this.eventHandlers.clear();
    this.connectionState = ConnectionState.DISCONNECTED;
  }
}
