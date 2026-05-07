/**
 * TypeScript types for Ticket SignalR events and responses
 */

export interface TicketMessageResponse {
  messageId: number;
  ticketId: number;
  senderId: number;
  senderName: string;
  senderRole: "user" | "admin";
  content: string;
  createdAt: string;
  isSeen: boolean;
  isDeleted: boolean;
}

export interface MessageSeenResponse {
  messageId: number;
  seenBy: number;
  seenByName: string;
  seenAt: string;
}

export interface MessageDeletedResponse {
  messageId: number;
  deletedBy: number;
  deletedByName: string;
  deletedAt: string;
}

export interface TicketTypingIndicatorResponse {
  ticketId: number;
  userId: number;
  userName: string;
  userRole: "user" | "admin";
  isTyping: boolean;
}

export interface TicketHistoryResponse {
  ticketId: number;
  messages: TicketMessageResponse[];
  currentPage: number;
  totalPages: number;
  totalMessages: number;
  hasNextPage: boolean;
}

export interface JoinedTicketResponse {
  ticketId: number;
  userId: number;
  joinedAt: string;
}

export interface TicketErrorResponse {
  message: string;
  code?: string;
  ticketId?: number;
}

export interface PongResponse {
  timestamp: string;
  latency?: number;
}

/**
 * Possible states for the ticket SignalR connection.
 */
export type SignalRConnectionState = "Connected" | "Connecting" | "Reconnecting" | "Disconnecting" | "Disconnected";
