# Support Ticket Real-Time Messaging - Implementation Guide

## Overview

Real-time bidirectional messaging between users and admins on the support ticket detail page using ASP.NET Core SignalR. When a message is sent from either side, it appears instantly on the other side without page reload.

## Architecture

```
User types message → MessageInput component
        ↓
SignalR invoke: SendMessage(ticketId, message)
        ↓
Backend hub broadcasts ReceiveMessage to ticket group
        ↓
ticket-signalr.service.ts receives → emits "ticketMessageReceived"
        ↓
Container component handler → setRealtimeMessages()
        ↓
Merge with historical messages → Display with auto-scroll
```

## Backend Contract

**Hub URL:** `http://localhost:5262/hubs/tickets`  
**Authentication:** JWT Bearer token via `accessTokenFactory`

### Client Invocations (Frontend → Backend)

| Method | Parameters | Description |
|--------|-----------|-------------|
| `JoinTicket` | `ticketId: number` | Join a ticket room to receive messages |
| `SendMessage` | `ticketId: number, message: string` | Send a message to a ticket |
| `Typing` | `ticketId: number, isTyping: boolean` | Typing indicator |
| `MarkMessageAsSeen` | `messageId: number` | Mark message as read |
| `DeleteMessage` | `messageId: number` | Delete a message |
| `GetTicketHistory` | `ticketId: number, page: number, pageSize: number` | Load paginated history |
| `Ping` | - | Keep-alive ping |

### Server Events (Backend → Frontend)

| Event | Payload | Description |
|-------|---------|-------------|
| `ReceiveMessage` | `TicketMessageResponse` | New message broadcast |
| `MessageSeen` | `MessageSeenResponse` | Read receipt |
| `MessageDeleted` | `MessageDeletedResponse` | Message deleted |
| `TypingIndicator` | `TicketTypingIndicatorResponse` | Someone is typing |
| `TicketHistory` | `TicketHistoryResponse` | History page loaded |
| `JoinedTicket` | `JoinedTicketResponse` | Confirmed joined room |
| `Error` | `TicketErrorResponse` | Error occurred |
| `Pong` | `PongResponse` | Ping response |

---

## Files Overview

| # | File | Status | Purpose |
|---|------|--------|---------|
| 1 | `features/support-tickets/types/ticket-signalr.ts` | NEW | TypeScript interfaces for SignalR events |
| 2 | `features/support-tickets/services/ticket-signalr.service.ts` | NEW | SignalR connection service (singleton) |
| 3 | `features/support-tickets/components/ticket-detail/ticket-detail-container.tsx` | MODIFIED | User-side ticket detail with SignalR + typing |
| 4 | `features/support-tickets/components/admin/admin-ticket-detail-container.tsx` | MODIFIED | Admin-side ticket detail with SignalR + typing |
| 5 | `features/support-tickets/components/ticket-detail/message-input.tsx` | MODIFIED | Send via SignalR + typing detection |
| 6 | `features/support-tickets/components/ticket-detail/conversation-messages.tsx` | MODIFIED | Removed double scrollbar |
| 7 | `features/support-tickets/components/ticket-detail/typing-indicator.tsx` | NEW | Animated bubble-style typing indicator |

---

## File 1: `features/support-tickets/types/ticket-signalr.ts` (NEW)

TypeScript interfaces for all 8 backend SignalR events.

```typescript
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
```

---

## File 2: `features/support-tickets/services/ticket-signalr.service.ts` (NEW)

Singleton SignalR service that manages the WebSocket connection to the ticket hub.

### Key Design Decisions

- **Singleton pattern** via `getTicketSignalRService()` - one connection shared across the app
- **Idempotent `connect()`** - deduplicates concurrent calls, reuses in-flight connection attempts
- **Event bus pattern** - backend events are mapped to internal event names and emitted to subscribers via `on()` / `emitEvent()`
- **Auto-rejoin** - on reconnect, automatically rejoins the ticket room that was active before disconnect
- **JWT auth** - token retrieved from `ManageAuthToken` with `Bearer ` prefix stripped
- **Exponential backoff** - reconnect delays: 1s, 2s, 4s, 8s, 16s (max 60s), up to 5 attempts

### Event Mapping

Backend events are received via `connection.on()` and re-emitted with prefixed internal names:

| Backend Event | Internal Event |
|---------------|---------------|
| `ReceiveMessage` | `ticketMessageReceived` |
| `MessageSeen` | `ticketMessageSeen` |
| `MessageDeleted` | `ticketMessageDeleted` |
| `TypingIndicator` | `ticketTypingIndicator` |
| `TicketHistory` | `ticketHistoryLoaded` |
| `JoinedTicket` | `ticketJoined` |
| `Error` | `ticketError` |
| `Pong` | `ticketPong` |
| *(connection lifecycle)* | `connectionStateChanged` |

### Full Code

```typescript
/**
 * Ticket SignalR Service Extension
 * Extends the existing SignalR service with ticket-specific methods
 * This is a separate service to avoid modifying the existing signalr-service.ts
 */
import * as signalR from "@microsoft/signalr";
import { toast } from "sonner";

import { logSignalREvent } from "@/lib/signalr-logger";
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";

import type {
  JoinedTicketResponse,
  MessageDeletedResponse,
  MessageSeenResponse,
  PongResponse,
  TicketErrorResponse,
  TicketHistoryResponse,
  TicketMessageResponse,
  TicketTypingIndicatorResponse,
} from "../types/ticket-signalr";

type EventHandler<T> = (data: T) => void;

export class TicketSignalRService {
  private connection: signalR.HubConnection | null = null;
  private connectPromise: Promise<void> | null = null;
  private hubUrl: string;
  private currentTicketId: number | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private pendingDisconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private eventHandlers: Map<string, Set<EventHandler<any>>> = new Map();

  constructor(apiUrl?: string) {
    const baseUrl = apiUrl || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5262";
    const cleanBaseUrl = baseUrl.replace(/\/api\/?$/, "");
    this.hubUrl = `${cleanBaseUrl}/hubs/tickets`;
  }

  // --- Connection Management ---

  async connect(): Promise<void> {
    if (this.pendingDisconnectTimer) {
      clearTimeout(this.pendingDisconnectTimer);
      this.pendingDisconnectTimer = null;
    }
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      this.emitEvent("connectionStateChanged", "Connected");
      return;
    }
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
      if (this.connection && this.connection.state === signalR.HubConnectionState.Disconnected) {
        this.connection = null;
      }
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
          timeout: 120000,
        })
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
              return null;
            }
            const delay = Math.min(1000 * Math.pow(2, retryContext.previousRetryCount), 60000);
            return delay;
          },
        })
        .withServerTimeout(120000)
        .withKeepAliveInterval(60000)
        .configureLogging(signalR.LogLevel.Information)
        .build();

      this.setupConnectionHandlers();
      this.setupEventHandlers();

      await this.connection.start();
      this.reconnectAttempts = 0;
      this.emitEvent("connectionStateChanged", "Connected");
    } catch (error) {
      console.error("❌ Ticket SignalR connection error:", error);
      this.connection = null;
      this.emitEvent("connectionStateChanged", "Disconnected");
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (!this.connection) return;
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

  // --- Ticket Room Methods ---

  async joinTicket(ticketId: number): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error("Ticket SignalR connection not established");
    }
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

  async leaveTicket(ticketId: number): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) return;
    try {
      await this.connection.invoke("LeaveTicket", ticketId);
      if (this.currentTicketId === ticketId) {
        this.currentTicketId = null;
      }
    } catch (error) {
      console.error("Failed to leave ticket:", error);
    }
  }

  // --- Message Methods ---

  async sendMessage(ticketId: number, message: string): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error("Ticket SignalR connection not established");
    }
    try {
      await this.connection.invoke("SendMessage", ticketId, message);
    } catch (error) {
      console.error("Failed to send ticket message:", error);
      toast.error("Failed to send message. Please try again.");
      throw error;
    }
  }

  async setTyping(ticketId: number, isTyping: boolean): Promise<void> { /* ... */ }
  async markMessageAsSeen(messageId: number): Promise<void> { /* ... */ }
  async deleteMessage(messageId: number): Promise<void> { /* ... */ }
  async getTicketHistory(ticketId: number, page: number, pageSize: number): Promise<void> { /* ... */ }
  async ping(): Promise<void> { /* ... */ }

  // --- Event Handlers ---

  private setupConnectionHandlers(): void {
    if (!this.connection) return;
    this.connection.onreconnecting(() => {
      this.reconnectAttempts++;
      this.emitEvent("connectionStateChanged", "Reconnecting");
    });
    this.connection.onreconnected(() => {
      this.reconnectAttempts = 0;
      this.emitEvent("connectionStateChanged", "Connected");
      if (this.currentTicketId) {
        this.joinTicket(this.currentTicketId).catch(console.error);
      }
    });
    this.connection.onclose(() => {
      this.emitEvent("connectionStateChanged", "Disconnected");
    });
  }

  private setupEventHandlers(): void {
    if (!this.connection) return;
    this.connection.on("ReceiveMessage", (data: TicketMessageResponse) => {
      this.emitEvent("ticketMessageReceived", data);
    });
    this.connection.on("MessageSeen", (data: MessageSeenResponse) => {
      this.emitEvent("ticketMessageSeen", data);
    });
    this.connection.on("MessageDeleted", (data: MessageDeletedResponse) => {
      this.emitEvent("ticketMessageDeleted", data);
    });
    this.connection.on("TypingIndicator", (data: TicketTypingIndicatorResponse) => {
      this.emitEvent("ticketTypingIndicator", data);
    });
    this.connection.on("TicketHistory", (data: TicketHistoryResponse) => {
      this.emitEvent("ticketHistoryLoaded", data);
    });
    this.connection.on("JoinedTicket", (data: JoinedTicketResponse) => {
      this.emitEvent("ticketJoined", data);
    });
    this.connection.on("Error", (data: TicketErrorResponse) => {
      this.emitEvent("ticketError", data);
    });
    this.connection.on("Pong", (data: PongResponse) => {
      this.emitEvent("ticketPong", data);
    });
  }

  // --- Pub/Sub System ---

  on<T>(eventName: string, handler: EventHandler<T>): () => void {
    if (!this.eventHandlers.has(eventName)) {
      this.eventHandlers.set(eventName, new Set());
    }
    this.eventHandlers.get(eventName)!.add(handler);
    return () => {
      const handlers = this.eventHandlers.get(eventName);
      if (handlers) handlers.delete(handler);
    };
  }

  private emitEvent<T>(eventName: string, data: T): void {
    logSignalREvent(eventName, data);
    const handlers = this.eventHandlers.get(eventName);
    if (handlers) {
      handlers.forEach((handler) => {
        try { handler(data); }
        catch (error) { console.error(`Error in event handler for ${eventName}:`, error); }
      });
    }
  }

  // --- Utility ---

  getConnectionState(): string { /* maps signalR states to strings */ }
  getCurrentTicketId(): number | null { return this.currentTicketId; }
  isConnected(): boolean { return this.connection?.state === signalR.HubConnectionState.Connected; }
}

// Singleton
let ticketSignalRServiceInstance: TicketSignalRService | null = null;

export function getTicketSignalRService(apiUrl?: string): TicketSignalRService {
  if (!ticketSignalRServiceInstance) {
    ticketSignalRServiceInstance = new TicketSignalRService(apiUrl);
  }
  return ticketSignalRServiceInstance;
}

export function resetTicketSignalRService(): void {
  if (ticketSignalRServiceInstance) {
    ticketSignalRServiceInstance.disconnect().catch(console.error);
    ticketSignalRServiceInstance = null;
  }
}
```

---

## File 3: `features/support-tickets/components/ticket-detail/ticket-detail-container.tsx` (MODIFIED)

User-side ticket detail page. Added SignalR connection, real-time message handling, connection status indicator, auto-scroll.

### What Changed

1. **Imports** - Added `useCallback`, `useRef` from React, `getTicketSignalRService`
2. **State** - Added `connectionStatus`, `realtimeMessages`, `messagesEndRef`
3. **SignalR useEffect** - Connect, join room, listen for messages, cleanup on unmount
4. **Message merge** - Combine historical (REST) + realtime (SignalR) with deduplication
5. **Auto-scroll** - Scroll to bottom on load and new messages
6. **Connection indicator** - Green/yellow/red dot + text in messages header
7. **handleMessageSent** - No longer calls `refetchMessages()`, just scrolls to bottom

### Key Code Sections

**SignalR initialization:**

```typescript
useEffect(() => {
  const service = getTicketSignalRService();

  // Listen for connection state changes
  const unsubConnection = service.on("connectionStateChanged", (state: string) => {
    if (state === "Connected") setConnectionStatus("connected");
    else if (state === "Connecting" || state === "Reconnecting") setConnectionStatus("connecting");
    else setConnectionStatus("disconnected");
  });

  // Listen for new messages
  const unsubMessage = service.on("ticketMessageReceived", (data: any) => {
    setRealtimeMessages((prev) => {
      const id = data.ticketMessageId || data.messageId;
      if (prev.some((msg) => (msg.ticketMessageId || msg.messageId) === id)) {
        return prev; // deduplicate
      }
      return [...prev, data];
    });
  });

  // Connect and join ticket room
  service.connect()
    .then(() => service.joinTicket(ticketId))
    .catch((error) => {
      console.error("[SignalR] Connection error:", error);
    });

  return () => {
    service.leaveTicket(ticketId).catch(console.error);
    unsubConnection();
    unsubMessage();
  };
}, [ticketId]);
```

**Message merge logic:**

```typescript
const allMessages = React.useMemo(() => {
  const historical = historicalMessages || [];
  const realtimeIds = new Set(
    realtimeMessages.map((m) => m.ticketMessageId || m.messageId)
  );

  // Keep historical messages not already in realtime
  const uniqueHistorical = historical.filter(
    (msg) => !realtimeIds.has(msg.ticketMessageId)
  );

  // Normalize realtime messages to TicketMessage format
  const normalizedRealtime = realtimeMessages.map((msg) => ({
    ticketMessageId: msg.ticketMessageId || msg.messageId,
    message: msg.message || msg.content,
    createdAt: msg.createdAt,
    createdBy: msg.createdBy || msg.senderId,
    seen: msg.seen || msg.isSeen || false,
    ticketId: msg.ticketId,
  }));

  return [...uniqueHistorical, ...normalizedRealtime].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}, [historicalMessages, realtimeMessages]);
```

**Auto-scroll:**

```typescript
const messagesEndRef = useRef<HTMLDivElement>(null);

const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
  messagesEndRef.current?.scrollIntoView({ behavior });
}, []);

// Scroll on load and new messages
useEffect(() => {
  if (sortedMessages.length > 0) {
    scrollToBottom("instant");
  }
}, [sortedMessages.length, scrollToBottom]);
```

**Connection status indicator in JSX:**

```tsx
<div className="border-b px-4 py-3 flex items-center justify-between">
  <h2 className="text-lg font-semibold">Messages</h2>
  <div className="flex items-center gap-2">
    <div
      className={`h-2 w-2 rounded-full ${
        connectionStatus === "connected"
          ? "bg-green-500"
          : connectionStatus === "connecting"
            ? "bg-yellow-500 animate-pulse"
            : "bg-red-500"
      }`}
    />
    <span className="text-xs text-muted-foreground">
      {connectionStatus === "connected"
        ? "Connected"
        : connectionStatus === "connecting"
          ? "Connecting..."
          : "Disconnected"}
    </span>
  </div>
</div>
```

**Scroll anchor in JSX:**

```tsx
<div className="flex-1 overflow-y-auto p-4">
  {/* Load Older Messages Button */}
  <ConversationMessages messages={sortedMessages} isLoading={messagesLoading} />
  <div ref={messagesEndRef} />  {/* scroll target */}
</div>
```

**No-refetch on message sent:**

```typescript
const handleMessageSent = () => {
  // SignalR will deliver the message in real-time, no need to refetch
  scrollToBottom();
};
```

---

## File 4: `features/support-tickets/components/admin/admin-ticket-detail-container.tsx` (MODIFIED)

Admin-side ticket detail page. Same changes as user-side with these differences:

- Includes `useTicketMessageUsers` for admin-side sender name resolution
- Imports `AdminTicketInfoSidebar` instead of `TicketInfoSidebar`
- Back button routes to `/admin/support-tickets`

The SignalR initialization, message merge, auto-scroll, singleton auth reset, and connection indicator code are identical to the user-side container. Both containers use the same `[SignalR]` console log prefix.

---

## File 5: `features/support-tickets/components/ticket-detail/message-input.tsx` (MODIFIED)

### What Changed

Previously sent messages via REST API (`useCreateTicketMessage`). Now sends via SignalR's `SendMessage` invoke with REST API fallback.

### Key Code

```typescript
import { getTicketSignalRService } from "@/features/support-tickets/services/ticket-signalr.service";

export function MessageInput({ ticketId, onMessageSent }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const createMessageMutation = useCreateTicketMessage();

  const handleSend = async () => {
    const trimmed = message.trim();
    if (!trimmed) {
      toast.error("Message cannot be empty");
      return;
    }

    setIsSending(true);

    try {
      // Send via SignalR for real-time delivery
      const service = getTicketSignalRService();
      if (service.isConnected()) {
        await service.sendMessage(ticketId, trimmed);
        setMessage("");
        onMessageSent();
      } else {
        // Fallback to REST API if SignalR is not connected
        console.warn("SignalR not connected, falling back to REST API");
        await new Promise<void>((resolve, reject) => {
          createMessageMutation.mutate(
            { ticketId, message: trimmed },
            {
              onSuccess: () => {
                setMessage("");
                onMessageSent();
                resolve();
              },
              onError: (error) => {
                reject(error);
              },
            },
          );
        });
      }
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      toast.error(errorMessage || "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  // ... rest of component (Textarea, Button, etc.)
  // Note: uses isSending instead of createMessageMutation.isPending
}
```

### Why This Matters

The backend SignalR hub only broadcasts `ReceiveMessage` when a message is sent via the `SendMessage` invoke. Sending via REST API creates the message in the database but does NOT trigger the SignalR broadcast. This is why the primary path MUST be SignalR.

---

## File 6: `features/support-tickets/components/ticket-detail/conversation-messages.tsx` (MODIFIED)

### What Changed

Removed the inner scroll container to fix double scrollbar.

```tsx
// BEFORE: had its own overflow-y-auto + maxHeight (caused double scrollbar)
<div className="flex flex-col gap-4 overflow-y-auto pr-2" style={{ maxHeight: "calc(100vh - 16rem)" }}>

// AFTER: no inner scroll, parent container handles scrolling
<div className="flex flex-col gap-4">
```

The parent container (`ticket-detail-container.tsx`) already has `overflow-y-auto` on the messages wrapper div. Having two nested scroll containers caused the double scrollbar issue.

---

## Data Flow Diagram

### Message Flow

```
┌─────────────────────┐         ┌─────────────────────┐
│   User Browser      │         │   Admin Browser      │
│   /support-tickets/16│        │   /admin/support-tickets/16│
└──────────┬──────────┘         └──────────┬──────────┘
           │                                │
     ┌─────▼──────┐                  ┌─────▼──────┐
     │ MessageInput│                  │ MessageInput│
     │  (Sends via │                  │  (Sends via │
     │  SignalR)   │                  │  SignalR)   │
     └─────┬──────┘                  └─────┬──────┘
           │ sendMessage()                  │ sendMessage()
           ▼                                ▼
     ┌──────────────────────────────────────────────┐
     │          Backend SignalR Hub                 │
     │          /hubs/tickets                       │
     │                                              │
     │  ReceiveMessage ──────────────────────────── │──┐
     └──────────────────────────────────────────────┘  │
           │                                │           │
           │  ReceiveMessage event          │  ReceiveMessage event
           ▼                                ▼
     ┌──────────────┐               ┌──────────────┐
     │ ticket-signalr│               │ ticket-signalr│
     │ .service.ts  │               │ .service.ts  │
     │              │               │              │
     │ emits:       │               │ emits:       │
     │ "ticketMessage│               │ "ticketMessage│
     │  Received"   │               │  Received"   │
     └──────┬───────┘               └──────┬───────┘
            │                               │
            ▼                               ▼
     ┌──────────────┐               ┌──────────────┐
     │ Container    │               │ Container    │
     │ setRealtime  │               │ setRealtime  │
     │ Messages()   │               │ Messages()   │
     └──────┬───────┘               └──────┬───────┘
            │                               │
            ▼                               ▼
     ┌──────────────┐               ┌──────────────┐
     │ Merge with   │               │ Merge with   │
     │ historical   │               │ historical   │
     │ → Display    │               │ → Display    │
     │ → Auto-scroll│               │ → Auto-scroll│
     └──────────────┘               └──────────────┘
```

### Typing Indicator Flow

```
User starts typing → 300ms debounce → Typing(ticketId, true) invoke
                                        ↓
                        Backend broadcasts TypingIndicator event
                                        ↓
                        Other side receives ticketTypingIndicator
                                        ↓
                        Shows bubble indicator inside message area
                                        ↓
User stops typing → 2s debounce → Typing(ticketId, false) invoke → Indicator disappears
User sends message → Typing(false) sent immediately → Indicator disappears
5s timeout → Indicator auto-clears if stop event missed
```

---

## Typing Indicator

### File: `features/support-tickets/components/ticket-detail/typing-indicator.tsx` (NEW)

A left-aligned bubble with Messenger-style sequentially bouncing dots and "typing..." text, styled to match the received-message bubble style.

```tsx
"use client";

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-2">
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-none bg-muted px-4 py-3">
        <span className="typing-dot typing-dot-delay-0 h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        <span className="typing-dot typing-dot-delay-1 h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        <span className="typing-dot typing-dot-delay-2 h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        <span className="ml-1 text-xs text-muted-foreground">typing...</span>
      </div>
    </div>
  );
}
```

Animation CSS (in `globals.css`):

```css
@keyframes typing-bounce {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.4;
  }
  30% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

.typing-dot {
  animation: typing-bounce 1.4s ease-in-out infinite;
}

/* Staggered delay utility classes for typing dots.
   Using CSS classes instead of Tailwind arbitrary [animation-delay:...] because
   Tailwind arbitrary values don't reliably override .typing-dot's animation declaration.
   Do NOT replace with inline styles or Tailwind arbitrary values */
.typing-dot-delay-0 { animation-delay: 0ms; }
.typing-dot-delay-1 { animation-delay: 200ms; }
.typing-dot-delay-2 { animation-delay: 400ms; }
```

Each dot bounces up (`translateY(-4px)`) one after another with 200ms stagger. The `animation-delay` is set via dedicated CSS utility classes (`typing-dot-delay-0/1/2`) instead of Tailwind arbitrary values or inline styles. Tailwind's arbitrary value syntax (`[animation-delay:200ms]`) does not reliably override CSS class declarations, and inline `style` props break the project's Tailwind-first convention. The utility classes are defined in `globals.css` with a comment explaining why they exist.

### Placement: Inside the message scroll area

The indicator is rendered **inside the scrollable message container**, not between the messages and input. This avoids layout shift:

```tsx
<div className="flex-1 overflow-y-auto p-4">
  <ConversationMessages messages={sortedMessages} isLoading={messagesLoading} />
  {isOtherUserTyping && (
    <div className="mt-4">
      <TypingIndicator />
    </div>
  )}
  <div ref={messagesEndRef} />
</div>
```

### Typing Detection: `message-input.tsx`

Debounced typing detection sends `Typing(true)` after 300ms of continuous input and `Typing(false)` after 2s of inactivity:

```typescript
const TYPING_START_DELAY = 300; // ms before sending Typing(true)
const TYPING_STOP_DELAY = 2000; // ms of inactivity before sending Typing(false)

// Inside MessageInput component:
const typingStartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
const typingStopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
const hasSentTypingStart = useRef(false);

const notifyTypingStart = () => {
  if (typingStartTimer.current) clearTimeout(typingStartTimer.current);
  typingStartTimer.current = setTimeout(() => {
    const service = getTicketSignalRService();
    if (service.isConnected()) {
      service.setTyping(ticketId, true).catch(() => {});
      hasSentTypingStart.current = true;
    }
  }, TYPING_START_DELAY);

  // Reset the stop timer each time user types
  if (typingStopTimer.current) clearTimeout(typingStopTimer.current);
  typingStopTimer.current = setTimeout(() => {
    notifyTypingStop();
  }, TYPING_STOP_DELAY);
};

const notifyTypingStop = () => {
  if (!hasSentTypingStart.current) return;
  const service = getTicketSignalRService();
  if (service.isConnected()) {
    service.setTyping(ticketId, false).catch(() => {});
    hasSentTypingStart.current = false;
  }
};

// In handleChange:
const handleChange = (e) => {
  setMessage(e.target.value);
  if (e.target.value.trim()) {
    notifyTypingStart();
  }
};

// In handleSend (after successful send):
notifyTypingStop();
```

### Container: Listening for Typing Events

Both user and admin containers subscribe to `ticketTypingIndicator` with a 5s timeout fallback:

```typescript
const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

// Inside SignalR useEffect:
const unsubTyping = service.on("ticketTypingIndicator", (data: any) => {
  if (data.isTyping) {
    setIsOtherUserTyping(true);
    // Auto-clear after 5s fallback
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsOtherUserTyping(false);
    }, 5000);
  } else {
    setIsOtherUserTyping(false);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  }
});

// Clear indicator when message arrives
const unsubMessage = service.on("ticketMessageReceived", (data: any) => {
  setRealtimeMessages((prev) => [...prev, data]);
  setIsOtherUserTyping(false); // hide typing when message arrives
});

// Cleanup
return () => {
  unsubTyping();
  if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
};
```

---

## Key Implementation Lessons

1. **Send via SignalR, not REST** - The backend only broadcasts `ReceiveMessage` when `SendMessage` is invoked on the hub. REST API calls do NOT trigger real-time events.

2. **Event name mapping** - Backend sends `ReceiveMessage`, but the service re-emits it as `ticketMessageReceived`. Components must subscribe to the internal event name, not the raw backend event name.

3. **Single scrollbar** - Only one container should have `overflow-y-auto`. Remove inner scroll containers to avoid double scrollbar.

4. **Message deduplication** - Real-time messages and historical messages can overlap. Use `ticketMessageId` for deduplication during merge.

5. **Auto-scroll anchor** - Use a `div` with `ref` at the bottom of the messages list, and call `scrollIntoView()` on load, send, and receive.

6. **Both sides need SignalR** - User and admin have separate container components. Both must independently initialize SignalR, connect, join the ticket room, and listen for messages.

7. **REST API fallback** - If SignalR is disconnected, fall back to REST API for message sending so the user can still communicate.

8. **Typing indicator as a bubble** - The typing indicator is rendered inside the message scroll area (not between messages and input) as a left-aligned bubble matching the received-message style (`bg-muted rounded-2xl rounded-tl-none`). No name/email shown - just animated dots + "typing..." text. Placing it inside the scroll area avoids layout shift.

9. **Typing debounce** - Send `Typing(true)` after 300ms of continuous typing (not on every keystroke). Send `Typing(false)` after 2s of inactivity or immediately when the message is sent. A 5s timeout fallback auto-clears the indicator in case the stop event is lost.

---

## Singleton Auth Reset

### The Problem

The `TicketSignalRService` is a singleton accessed via `getTicketSignalRService()`. SignalR's `accessTokenFactory` is only called during the **initial WebSocket handshake and reconnection** - not on every `invoke()` call. Once connected, the connection remains authenticated as whoever originally connected.

This causes a critical bug when a different user logs in without a page reload:

1. **User A** logs in, opens a ticket - SignalR connects with User A's JWT
2. **User B** logs in (different account, no page reload)
3. The singleton still holds User A's authenticated connection
4. `service.isConnected()` returns `true` (connection is technically alive)
5. `service.sendMessage()` invokes on User A's connection - the backend either rejects or misattributes the message
6. User B's messages vanish like ghosts - the input clears but nothing appears
7. After a reload, a fresh singleton is created with User B's token and everything works

### The Fix

Both `ticket-detail-container.tsx` and `admin-ticket-detail-container.tsx` watch `user?.id` and reset the singleton when it changes:

```tsx
import { resetTicketSignalRService } from "@/features/support-tickets/services/ticket-signalr.service";
import { useAuth } from "@/context/auth/auth-context";

export default function TicketDetailContainer({ ticketId }: Props) {
  const { user } = useAuth();

  // Reset SignalR singleton when auth user changes (e.g. different user logs in without reload)
  useEffect(() => {
    return () => {
      resetTicketSignalRService();
    };
  }, [user?.id]);

  // Initialize SignalR for real-time updates
  useEffect(() => {
    const service = getTicketSignalRService();
    // ... connect, join, listen ...
  }, [ticketId]);
}
```

### How the Reset Works

When `user?.id` changes:

1. The cleanup function fires, calling `resetTicketSignalRService()`
2. Inside `resetTicketSignalRService()`: the singleton reference is **nulled immediately**, then the old connection is disconnected asynchronously
3. The `[ticketId]` effect's cleanup also fires (because the component re-renders), disconnecting from the old ticket room
4. The `[ticketId]` effect re-runs, calling `getTicketSignalRService()` which creates a **fresh instance**
5. The new `connect()` call uses `accessTokenFactory` which reads the **new user's JWT** from `ManageAuthToken.getToken()`
6. The connection is now authenticated as User B, and messages work correctly

### Why the Singleton Is Nulled Before Disconnect

```typescript
export function resetTicketSignalRService(): void {
  if (ticketSignalRServiceInstance) {
    const instance = ticketSignalRServiceInstance;
    ticketSignalRServiceInstance = null;  // Null FIRST
    instance.disconnect().catch(console.error);  // Then disconnect async
  }
}
```

The singleton is nulled **before** the async `disconnect()` completes. This ensures that if `getTicketSignalRService()` is called during the disconnect (e.g. from a re-rendering component), it gets a fresh instance rather than the one being torn down.

---

## Auto-Scroll Behavior

### When Scrolling Triggers

Auto-scroll fires on two conditions:

1. **New messages** (`sortedMessages.length` changes) - instant scroll
2. **Typing indicator appears/disappears** (`isOtherUserTyping` changes) - smooth scroll

```typescript
useEffect(() => {
  if (sortedMessages.length > 0 || isOtherUserTyping) {
    scrollToBottom(isOtherUserTyping ? "smooth" : "instant");
  }
}, [sortedMessages.length, isOtherUserTyping, scrollToBottom]);
```

Scrolling smoothly for typing indicator prevents jarring jumps when the indicator bubble appears at the bottom. Scrolling instantly for new messages gives immediate visual feedback.

---

## Console Logging Policy

Only essential SignalR events are logged. No verbose/emoji-prefixed logs, no per-step status messages:

| Log | Level | When |
|-----|-------|------|
| `[SignalR] Connection: <state>` | `log` | Connection state changes (Connected/Connecting/Reconnecting/Disconnected) |
| `[SignalR] Message received: <data>` | `log` | Real-time message arrives |
| `[SignalR] Typing: <bool>` | `log` | Typing indicator event |
| `[SignalR] Connection error: <err>` | `error` | Connection fails |
| `[SignalR] Not connected, falling back to REST API` | `warn` | REST fallback triggered |

Removed: initialization logs, cleanup logs, "Adding new message to display" logs, connected/joined success logs, emoji prefixes. Both user and admin containers use the same `[SignalR]` prefix.

