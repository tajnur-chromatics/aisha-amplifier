# Aisha AI / Content Assistant - Complete Documentation

**A Comprehensive Guide for Junior Developers**

---

## Table of Contents

1. [Overview](#overview)
2. [What is SignalR?](#what-is-signalr)
3. [Architecture & Data Flow](#architecture--data-flow)
4. [SignalR Implementation](#signalr-implementation)
5. [Frontend Components](#frontend-components)
6. [Hooks & Context](#hooks--context)
7. [API Services](#api-services)
8. [Type Definitions](#type-definitions)
9. [Message Flow](#message-flow)
10. [Common Patterns](#common-patterns)
11. [Troubleshooting](#troubleshooting)

---

## Overview

The **Aisha AI Content Assistant** is a real-time chat application that helps users generate content (Instagram posts, Facebook posts, Instagram Reels, etc.) through natural language conversations. It uses **SignalR** for real-time bidirectional communication between the frontend and backend.

### Key Features:

- **Real-time streaming** of AI responses (word-by-word)
- **Granular agent progress** (Thinking process) with historical logging
- **Content generation** (images, videos, text posts) with live status tracking
- **Conversation persistence** (messages and thinking steps saved to database)
- **Automatic reconnection** (handles network interruptions)
- **Multiple conversation management** (sidebar with conversation history)

---

## What is SignalR?

### Simple Explanation

Think of SignalR like a **phone call** instead of **sending letters**:

- **Traditional HTTP (REST API)**: Like sending a letter - you ask a question, wait for a response, then ask another question. One-way communication.
- **SignalR (WebSockets)**: Like a phone call - both sides can talk whenever they want. Two-way, real-time communication.

### Why We Use SignalR

1. **Real-time Updates**: The AI can send messages to you as they're generated, not just when you ask
2. **Bidirectional**: Both frontend and backend can initiate communication
3. **Efficient**: Keeps one connection open instead of making new requests constantly
4. **Push Notifications**: Backend can "push" updates to frontend (typing indicators, content ready notifications)

### How SignalR Works

```
┌──────────────┐                    ┌──────────────┐
│   Frontend   │ ◄──WebSocket───► │   Backend    │
│   (React)    │                    │   (.NET)     │
└──────────────┘                    └──────────────┘
       │                                    │
       │  1. Connect()                      │
       │──────────────────────────────────►│
       │                                    │
       │  2. JoinConversation(123)          │
       │──────────────────────────────────►│
       │                                    │
       │  3. SendMessage("Create a post")   │
       │──────────────────────────────────►│
       │                                    │
       │  4. TypingIndicator(true) ◄────────│
       │                                    │
       │  5. OnMessageReceived(...) ◄───────│
       │                                    │
       │  6. OnContentReady(...) ◄──────────│
       └────────────────────────────────────┘
```

### SignalR Terminology

- **Hub**: The server-side endpoint (like `/hubs/aisha`) that handles connections
- **Connection**: The active WebSocket link between client and server
- **Invoke**: Client calling a server method (e.g., `SendMessage`)
- **On**: Client listening for server events (e.g., `OnMessageReceived`)
- **Group**: A way to broadcast messages to specific users (we use conversation IDs)

---

## Architecture & Data Flow

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Application                       │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    UI Components                       │  │
│  │  (ContentAssistantContainer, ConversationContainer)   │  │
│  └─────────────────────┬─────────────────────────────────┘  │
│                        │                                     │
│  ┌─────────────────────▼─────────────────────────────────┐  │
│  │              SignalR Context (Provider)               │  │
│  │  - Connection Management                              │  │
│  │  - Event Handling                                     │  │
│  │  - Message State                                      │  │
│  └─────────────────────┬─────────────────────────────────┘  │
│                        │                                     │
│  ┌─────────────────────▼─────────────────────────────────┐  │
│  │              SignalR Service (Class)                  │  │
│  │  - Low-level connection handling                      │  │
│  │  - Event subscription                                 │  │
│  └─────────────────────┬─────────────────────────────────┘  │
└────────────────────────┼─────────────────────────────────────┘
                         │
                         │ WebSocket
                         │
┌────────────────────────▼─────────────────────────────────────┐
│                    .NET Backend                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │               BentoHub (SignalR Hub)                 │  │
│  │  - JoinConversation()                                  │  │
│  │  - SendMessage()                                       │  │
│  │  - LeaveConversation()                                 │  │
│  └────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │            Business Logic Services                     │  │
│  │  - AI Content Generation                              │  │
│  │  - Database Operations                                │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

### Complete Data Flow

Let's walk through a **complete user interaction** step by step:

#### Step 1: User Opens Content Assistant

```
User navigates to /content-assistant
          ↓
Layout.tsx wraps page with SignalRProvider
          ↓
SignalRProvider automatically connects to WebSocket
          ↓
ConnectionState: CONNECTING → CONNECTED
```

#### Step 2: User Types and Sends Message

```
User types "Create an Instagram post about coffee"
          ↓
Clicks Send Button
          ↓
ContentAssistantContainer.handlePromptSubmit()
          ↓
1. Create new conversation (if first message)
2. Join conversation via SignalR
3. Send message via SignalR.sendMessage()
          ↓
Navigate to /content-assistant/[conv_id]
```

#### Step 3: Backend Processes Message

```
Backend receives SendMessage()
          ↓
1. Save user message to database
2. Extract intent (e.g., "generate_instagram_post")
3. Trigger AI content generation (async)
4. Send TypingIndicator(true) to frontend
          ↓
AI generates content...
          ↓
Backend sends OnMessageReceived(assistantResponse)
          ↓
Backend sends OnContentReady(generatedContent)
```

#### Step 4: Frontend Receives Updates

```
SignalRContext receives "TypingIndicator"
          ↓
Shows typing animation in UI
          ↓
SignalRContext receives "OnMessageReceived"
          ↓
Adds assistant message to messages array
          ↓
SignalRContext receives "OnContentReady"
          ↓
Updates message with generated content
          ↓
Shows Instagram post preview card
```

---

## SignalR Implementation

### 1. SignalR Service (`services/signalr-service.ts`)

This is the **low-level** class that handles the actual WebSocket connection.

#### Line-by-Line Explanation

```typescript
// Line 16-32: Constructor
export class SignalRService {
  private connection: signalR.HubConnection | null = null;
  // The actual SignalR connection object (null when disconnected)

  private hubUrl: string;
  // The backend WebSocket URL (e.g., "http://localhost:5262/hubs/aisha")

  private currentConversationId: number | null = null;
  // Tracks which conversation we're currently in

  private reconnectAttempts = 0;
  // Counts how many times we've tried to reconnect

  private maxReconnectAttempts = 5;
  // Maximum number of reconnection attempts before giving up

  private eventHandlers: Map<string, Set<EventHandler<any>>> = new Map();
  // Stores all event listeners (like "messageReceived", "contentReady")
  // Uses a Map of Sets to allow multiple listeners per event

  constructor(apiUrl?: string) {
    // Build the hub URL
    const baseUrl =
      apiUrl || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5262";
    const cleanBaseUrl = baseUrl.replace(/\/api\/?$/, ""); // Remove "/api" suffix
    this.hubUrl = `${cleanBaseUrl}/hubs/aisha`; // Add hub path

    // Example: "http://localhost:5262/api" → "http://localhost:5262/hubs/aisha"
  }
}
```

**Why we clean the URL**: The API URL might be `http://localhost:5262/api`, but SignalR hubs are at the root level, not under `/api`. So we remove `/api` and add `/hubs/aisha`.

#### Line 37-107: Connect Method

```typescript
async connect(): Promise<void> {
  // Line 38-44: Check if already connected
  if (this.connection) {
    console.warn("SignalR: Already connected or connecting");
    this.emitEvent("connectionStateChanged", this.getConnectionState());
    return; // Don't create duplicate connections
  }

  try {
    // Line 48: Immediately notify UI we're connecting
    this.emitEvent("connectionStateChanged", ConnectionState.CONNECTING);

    // Line 50-54: Get authentication token
    const token = ManageAuthToken.getToken()?.replace("Bearer ", "");
    // ManageAuthToken.getToken() returns "Bearer eyJhbGc..."
    // We remove "Bearer " to get just the JWT token

    if (!token) {
      throw new Error("No authentication token found");
      // Can't connect without authentication
    }

    // Line 56-86: Build the connection
    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(this.hubUrl, {
        // Line 58-60: Token factory
        accessTokenFactory: () => {
          return token;
          // This function is called every time SignalR needs to authenticate
          // Allows for token refresh without reconnecting
        },

        // Line 61: Don't skip negotiation
        skipNegotiation: false,
        // Negotiation = initial handshake to determine best transport method

        // Line 62-64: Transport methods
        transport:
          signalR.HttpTransportType.WebSockets |
          signalR.HttpTransportType.ServerSentEvents,
        // Try WebSockets first, fall back to Server-Sent Events if needed
        // The "|" is a bitwise OR to combine multiple options

        // Line 68: Connection timeout
        timeout: 120000, // 2 minutes
        // If no response in 2 minutes, connection is considered failed
      })

      // Line 70-82: Automatic reconnection
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: (retryContext) => {
          // This function determines how long to wait before next retry

          if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
            return null; // Stop trying after 5 attempts
          }

          // Exponential backoff formula
          const delay = Math.min(
            1000 * Math.pow(2, retryContext.previousRetryCount),
            60000
          );
          // Attempt 0: 1000 * 2^0 = 1000ms (1 second)
          // Attempt 1: 1000 * 2^1 = 2000ms (2 seconds)
          // Attempt 2: 1000 * 2^2 = 4000ms (4 seconds)
          // Attempt 3: 1000 * 2^3 = 8000ms (8 seconds)
          // Attempt 4: 1000 * 2^4 = 16000ms (16 seconds)
          // Max: 60000ms (1 minute)

          return delay;
        },
      })

      // Line 83-84: Server timeout and keep-alive
      .withServerTimeout(120000) // 2 minutes
      .withKeepAliveInterval(60000) // 1 minute
      // Keep-alive = ping server every 60 seconds to keep connection alive

      // Line 85: Logging
      .configureLogging(signalR.LogLevel.Information)
      // Logs connection info to browser console

      // Line 86: Build the connection
      .build();
      // Creates the actual connection object (but doesn't connect yet)

    // Line 88-89: Setup handlers
    this.setupConnectionHandlers(); // Handle reconnection, disconnection
    this.setupEventHandlers(); // Handle message events

    // Line 91: Actually connect
    await this.connection.start();
    // This is when the WebSocket connection is established

    // Line 93: Reset reconnect counter
    this.reconnectAttempts = 0;

    // Line 95: Notify UI we're connected
    this.emitEvent("connectionStateChanged", ConnectionState.CONNECTED);

  } catch (error) {
    // Line 96-106: Error handling
    console.error("SignalR connection error:", error);
    this.emitEvent("connectionStateChanged", ConnectionState.DISCONNECTED);
    throw error; // Re-throw so caller can handle it
  }
}
```

**Key Concepts:**

- **`async/await`**: Makes asynchronous code look synchronous
- **`Promise<void>`**: Function is async but doesn't return a value
- **Exponential backoff**: Wait longer between each retry attempt
- **Token factory**: Function that provides authentication token on demand

#### Line 135-151: Join Conversation

```typescript
async joinConversation(conversationId: number): Promise<void> {
  // Line 136-142: Check connection
  if (
    !this.connection ||
    this.connection.state !== signalR.HubConnectionState.Connected
  ) {
    throw new Error("SignalR connection not established");
    // Can't join if not connected
  }

  try {
    // Line 145: Invoke server method
    await this.connection.invoke("JoinConversation", conversationId);
    // "invoke" = call a method on the server
    // "JoinConversation" = method name in backend BentoHub
    // conversationId = parameter passed to the server method

    // Line 146: Track current conversation
    this.currentConversationId = conversationId;
    // Save it so we can rejoin after reconnection

  } catch (error) {
    console.error("Failed to join conversation:", error);
    throw error;
  }
}
```

**What happens on the backend:**

1. Backend receives `JoinConversation(123)`
2. Adds this connection to a "group" named "conversation-123"
3. Now any messages sent to that group will reach this connection

#### Line 177-192: Send Message

```typescript
async sendMessage(conversationId: number, message: string): Promise<void> {
  // Line 178-183: Check connection
  if (
    !this.connection ||
    this.connection.state !== signalR.HubConnectionState.Connected
  ) {
    throw new Error("SignalR connection not established");
  }

  try {
    // Line 186: Invoke server method
    await this.connection.invoke("SendMessage", conversationId, message);
    // Backend receives: SendMessage(conversationId: 123, message: "Create a post")

  } catch (error) {
    console.error("Failed to send message:", error);
    toast.error("Failed to send message. Please try again.");
    throw error;
  }
}
```

**Flow:**

1. User types message in UI
2. Frontend calls `sendMessage(123, "Create a post")`
3. SignalR sends it to backend via WebSocket
4. Backend processes message
5. Backend sends response back via WebSocket
6. Frontend receives response in event handler

#### Line 223-274: Setup Event Handlers

```typescript
private setupEventHandlers(): void {
  if (!this.connection) return;

  // Line 227-233: Message received
  this.connection.on(
    "OnMessageReceived", // Event name from backend
    (response: MessageReceivedResponse) => {
      console.log("Message received from assistant: ", response);
      this.emitEvent("messageReceived", response);
      // Forward to our own event system
    }
  );

  // "on" = listen for events from server
  // "OnMessageReceived" = event name (defined in backend)
  // The callback function runs when backend sends this event

  // Line 236-238: Content ready
  this.connection.on("OnContentReady", (data: ContentReadyResponse) => {
    this.emitEvent("contentReady", data);
    // Fired when image/video generation is complete
  });

  // Line 241-247: Generation failed
  this.connection.on(
    "OnGenerationFailed",
    (data: GenerationFailedResponse) => {
      console.error("Generation failed:", data.error);
      this.emitEvent("generationFailed", data);
      // Fired when AI fails to generate content
    }
  );

  // Line 250-252: Agent progress (Thinking process)
  this.connection.on("OnAgentProgress", (data: AgentProgressStep) => {
    this.emitEvent("agentProgress", data);
    // Real-time updates on what the agent is doing (searching, tool use, etc.)
  });

  // Line 255-257: Agent stream token (Word-by-word response)
  this.connection.on("OnAgentStreamToken", (data: AgentStreamTokenResponse) => {
    this.emitEvent("agentStreamToken", data);
    // Fired as the AI generates text, word by word
  });

  // Line 260-262: Agent complete (Finalization)
  this.connection.on("OnAgentComplete", (data: AgentCompleteResponse) => {
    this.emitEvent("agentComplete", data);
    // Fired when the entire agent execution is finished
  });

  // Line 265-267: Typing indicator (Legacy - mostly replaced by AgentProgress)
  this.connection.on("TypingIndicator", (data: TypingIndicatorResponse) => {
    this.emitEvent("typingIndicator", data);
  });
}
```

**Event System:**

- Backend sends events like `OnMessageReceived`, `OnContentReady`
- We listen with `.on(eventName, callback)`
- We forward them to our own event system with `emitEvent()`
- Components can subscribe to our events

#### Line 279-293: Event Subscription System

```typescript
on<T>(eventName: string, handler: EventHandler<T>): () => void {
  // Line 280-282: Create event handler set if doesn't exist
  if (!this.eventHandlers.has(eventName)) {
    this.eventHandlers.set(eventName, new Set());
  }
  // eventHandlers is a Map: { "messageReceived" → Set([handler1, handler2]) }

  // Line 284: Add handler to set
  this.eventHandlers.get(eventName)!.add(handler);
  // The "!" tells TypeScript "I know this exists"

  // Line 287-292: Return unsubscribe function
  return () => {
    const handlers = this.eventHandlers.get(eventName);
    if (handlers) {
      handlers.delete(handler);
    }
  };
  // This allows: const unsub = service.on("event", handler); unsub();
}
```

**Why use Map<string, Set>?**

- **Map**: Fast lookup by event name
- **Set**: Allows multiple handlers per event, prevents duplicates

**Usage example:**

```typescript
const unsubscribe = service.on("messageReceived", (data) => {
  console.log("Message:", data);
});

// Later...
unsubscribe(); // Stop listening
```

#### Line 298-309: Emit Event

```typescript
private emitEvent<T>(eventName: string, data: T): void {
  // Line 299: Get all handlers for this event
  const handlers = this.eventHandlers.get(eventName);

  if (handlers) {
    // Line 301-307: Call each handler
    handlers.forEach((handler) => {
      try {
        handler(data); // Call the handler function with data
      } catch (error) {
        console.error(`Error in event handler for ${eventName}:`, error);
        // Don't let one handler's error break others
      }
    });
  }
}
```

**Example flow:**

```
Backend sends "OnMessageReceived" event
          ↓
setupEventHandlers callback receives it
          ↓
Calls emitEvent("messageReceived", data)
          ↓
Finds all handlers subscribed to "messageReceived"
          ↓
Calls each handler with the data
```

---

### 2. SignalR Context (`context/signalr-context.tsx`)

This is the **high-level** React context that wraps the SignalR service and provides it to components.

#### Why We Need Context

**Problem without context:**

- Every component would need to create its own SignalR connection
- Multiple connections = waste of resources
- Hard to share connection state between components

**Solution with context:**

- One connection shared by entire app
- Components can access connection easily with `useSignalRContext()`
- Centralized state management

#### Line 61-70: Provider Component

```typescript
export function SignalRProvider({ children }: { children: React.ReactNode }) {
  // Line 62-67: State management
  const [connectionState, setConnectionState] = useState<ConnectionState>(
    ConnectionState.DISCONNECTED
  );
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [agentProgress, setAgentProgress] = useState<AgentProgressState | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  // connectionState: DISCONNECTED, CONNECTING, CONNECTED, RECONNECTING
  // isTyping: true when AI is generating response (legacy)
  // error: stores any error messages
  // messages: all chat messages in current conversation
  // agentProgress: tracks the Thinking Process steps
  // isStreaming: true when text is currently being streamed word-by-word
  // Line 69-70: Refs (persist across renders)
  const serviceRef = useRef<SignalRService>(getSignalRService());
  const unsubscribersRef = useRef<Array<() => void>>([]);

  // serviceRef: holds the SignalR service instance
  // unsubscribersRef: holds cleanup functions for event listeners
```

**`useState` vs `useRef`:**

- **`useState`**: Causes re-render when changed (for UI state)
- **`useRef`**: Doesn't cause re-render, persists across renders (for service instances)

#### Line 78-225: Setup Event Listeners Effect

```typescript
useEffect(() => {
  const service = serviceRef.current;

  // Line 82-90: Connection state changes
  const unsubConnectionState = service.on<ConnectionState>(
    "connectionStateChanged",
    (state) => {
      setConnectionState(state); // Update React state
      if (state === ConnectionState.DISCONNECTED) {
        setIsTyping(false); // Clear typing when disconnected
      }
    },
  );

  // Line 93-131: Message received
  const unsubMessageReceived = service.on<MessageReceivedResponse>(
    "messageReceived",
    (response) => {
      // Line 97-103: Debug logging
      console.log("WebSocket message received:", {
        role: response.role,
        messagePreview: response.message.substring(0, 100),
        linkedGenerationType: response.linkedGenerationType,
        // ...
      });

      // Line 106-112: Extract generation ID
      const generationId = response.generationStatus?.generationId;
      const linkedGenerationId =
        typeof generationId === "number"
          ? generationId
          : generationId
            ? parseInt(generationId, 10)
            : response.linkedGenerationId;
      // Handle both number and string IDs

      // Line 115-126: Create chat message
      const message: ChatMessage = {
        id: `${Date.now()}-${Math.random()}`, // Unique ID
        role: response.role, // "user" or "assistant"
        content: response.message,
        timestamp: new Date(response.createdAt),
        generatedContent: response.generationStatus?.content,
        isGenerating: response.generationStatus?.status === "Pending",
        linkedGenerationType:
          response.generationStatus?.type || response.linkedGenerationType,
        linkedGenerationId: linkedGenerationId || null,
        bentoMessageId: response.messageId,
      };

      // Line 128: Add to messages array
      setMessages((prev) => [...prev, message]);
      // React state update: create new array with new message

      // Line 129: Clear typing indicator
      setIsTyping(false);
    },
  );

  // Line 134-164: Content ready
  const unsubContentReady = service.on<ContentReadyResponse>(
    "contentReady",
    (data) => {
      console.log("Content ready received:", data);

      // Line 139-163: Update last message
      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];

        if (lastMessage?.isGenerating) {
          // Line 143-159: Update the message with generated content
          return [
            ...prev.slice(0, -1), // All messages except last
            {
              ...lastMessage, // Spread existing message
              isGenerating: false, // No longer generating
              content:
                typeof data.content === "string"
                  ? data.content
                  : lastMessage.content,
              generatedContent: data.content as any,
              url: data.url, // Image/video URL
              urls: data.urls, // Multiple URLs
              thumbnailUrl: data.thumbnailUrl, // Video thumbnail
              linkedGenerationType:
                data.linkedGenerationType ||
                data.type ||
                lastMessage.linkedGenerationType,
              linkedGenerationId:
                data.linkedGenerationId || lastMessage.linkedGenerationId,
            },
          ];
        }

        return prev; // No change if not generating
      });
    },
  );

  // Lines 167-193: Generation failed handler
  // Lines 196-202: Typing indicator handler
  // Lines 205-208: Error handler

  // Line 211-218: Store all unsubscribers
  unsubscribersRef.current = [
    unsubConnectionState,
    unsubMessageReceived,
    unsubContentReady,
    unsubGenerationFailed,
    unsubTypingIndicator,
    unsubError,
  ];

  // Line 221-224: Cleanup function
  return () => {
    unsubscribersRef.current.forEach((unsub) => unsub());
    unsubscribersRef.current = [];
  };
  // This runs when component unmounts
  // Prevents memory leaks by removing event listeners
}, []); // Empty dependency array = run once on mount
```

**Key React Concepts:**

**`useEffect` cleanup:**

```typescript
useEffect(() => {
  // Setup code
  const subscription = subscribe();

  return () => {
    // Cleanup code (runs on unmount)
    subscription.unsubscribe();
  };
}, []);
```

**State updates with previous value:**

```typescript
setMessages((prev) => [...prev, newMessage]);
// prev = current state
// Returns new array with new message added
// React detects change and re-renders
```

#### Line 231-286: Auto-Connect Effect

```typescript
useEffect(() => {
  let mounted = true; // Track if component is still mounted
  let connecting = false; // Prevent duplicate connection attempts

  async function initialize() {
    // Line 236-238: Prevent duplicate connections
    if (connecting) {
      return;
    }

    try {
      connecting = true;
      setError(null);

      // Line 245-251: Check if already connected
      const currentState = serviceRef.current.getConnectionState();

      if (currentState === ConnectionState.CONNECTED) {
        setConnectionState(ConnectionState.CONNECTED);
        connecting = false;
        return; // Already connected, nothing to do
      }

      if (currentState === ConnectionState.CONNECTING) {
        connecting = false;
        return; // Already connecting, wait
      }

      // Line 258: Connect
      await serviceRef.current.connect();

      // Line 260-262: Success (if still mounted)
      if (mounted) {
        // Don't show toast, connection indicator is enough
      }
    } catch (err) {
      // Line 264-271: Error handling
      const errorMessage =
        err instanceof Error ? err.message : "Connection failed";
      console.error("SignalRProvider: Connection error:", errorMessage);

      if (mounted) {
        setError(errorMessage);
        toast.error("Failed to connect to AI Assistant");
      }
    } finally {
      connecting = false; // Always reset flag
    }
  }

  initialize(); // Start connection

  // Line 279-285: Cleanup on unmount
  return () => {
    mounted = false; // Mark as unmounted

    if (!connecting) {
      serviceRef.current.disconnect().catch(console.error);
      // Only disconnect if not currently connecting
    }
  };
}, []); // Run once on mount
```

**Why check `mounted`?**

- Async operations can complete after component unmounts
- Setting state on unmounted component causes React warning
- `mounted` flag prevents this

**Pattern:**

```typescript
useEffect(() => {
  let mounted = true;

  async function fetchData() {
    const data = await api.getData();

    if (mounted) {
      // Only update state if still mounted
      setData(data);
    }
  }

  fetchData();

  return () => {
    mounted = false; // Cleanup
  };
}, []);
```

#### Line 317-345: Send Message Function

```typescript
const sendMessage = useCallback(
  async (conversationId: number, message: string) => {
    try {
      setError(null);

      // Line 322-328: Optimistic update
      const userMessage: ChatMessage = {
        id: `${Date.now()}-${Math.random()}`,
        role: "user",
        content: message,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);
      // Add message to UI immediately (don't wait for server)

      // Line 331-332: Send via SignalR
      await serviceRef.current.sendMessage(conversationId, message);

      // Line 335: Show typing indicator
      setIsTyping(true);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to send message";
      setError(errorMessage);
      setIsTyping(false);
      throw err;
    }
  },
  [], // No dependencies, function never changes
);
```

**Optimistic Update Pattern:**

1. Immediately add message to UI (feels instant)
2. Send to server in background
3. If server fails, show error and remove message
4. If server succeeds, message stays

---

### 2. Agent Progress Card (`agent-progress-card.tsx`)

A floating progress indicator that listens to SignalR `agentProgress` events. It displays the current tool being used or the status of the AI's internal reasoning in real-time.

**Key Features:**
- Visual status indicators (Emerald theme)
- Dynamic tool/task labels
- Non-blocking layout (fixed position)

### 3. Message Container (`message-container.tsx`)

Advanced message display that handles:
- **Streaming text**: Word-by-word updates via `OnAgentStreamToken`
- **Thinking Process**: Collapsible history of agent steps persisted via `agentSteps`
- **Media Previews**: Instagram/Facebook/Reel specific cards
**`useCallback`:**

```typescript
const callback = useCallback(() => {
  // Function code
}, [dependencies]);
// Memoizes function to prevent re-creation on every render
// Only re-creates if dependencies change
```

---

## Frontend Components

### 1. Content Assistant Container (`content-assistant-container.tsx`)

This is the **main page** component (`/content-assistant`).

#### Line 10-25: Component Setup

```typescript
export default function ContentAssistantContainer() {
  const router = useRouter(); // Next.js navigation
  const [prompt, setPrompt] = useState(""); // User's input
  const [conversationId, setConversationId] = useState<number | null>(null);

  // Line 16-25: Get SignalR context
  const {
    connectionState,
    isConnected,
    isTyping,
    sendMessage: sendMessageViaContext,
    joinConversation,
    onContentReady,
    onGenerationFailed,
    onError,
  } = useSignalRContext();
  // This is the Context we created earlier
  // Provides access to connection state and methods
}
```

#### Line 28-49: Setup Event Handlers

```typescript
useEffect(() => {
  // Subscribe to content ready event
  const unsubContentReady = onContentReady((data) => {
    console.log("Content ready:", data);
    toast.success("Content generated successfully!");
  });

  // Subscribe to generation failed event
  const unsubGenerationFailed = onGenerationFailed((data) => {
    console.error("Generation failed:", data);
    toast.error(`Generation failed: ${data.error}`);
  });

  // Subscribe to error event
  const unsubError = onError((error) => {
    console.error("SignalR error:", error);
    toast.error(error.message);
  });

  // Cleanup subscriptions on unmount
  return () => {
    unsubContentReady();
    unsubGenerationFailed();
    unsubError();
  };
}, [onContentReady, onGenerationFailed, onError]);
```

#### Line 51-91: Handle Prompt Submit

```typescript
const handlePromptSubmit = async (submittedPrompt: string) => {
  // Line 52-55: Check connection
  if (!isConnected) {
    toast.error("Not connected to AI Assistant");
    return;
  }

  // Line 58-81: Create conversation if first message
  if (!conversationId) {
    try {
      // Line 60-62: Call API to create conversation
      const result = await BentoConversationAPI.createConversation(
        `Chat - ${new Date().toLocaleString()}`,
      );

      if (result.isSuccess && result.id) {
        // Line 65-66: Save conversation ID and join
        setConversationId(result.id);
        await joinConversation(result.id);

        // Line 69: Send the message
        await sendMessageViaContext(result.id, submittedPrompt);

        // Line 72: Navigate to conversation page
        router.push(`/content-assistant/${result.id}`);
      } else {
        throw new Error(result.message || "Failed to create conversation");
      }
    } catch (error) {
      console.error("Create conversation error:", error);
      toast.error("Failed to create conversation");
    }
    return;
  }

  // Line 83-90: Send message to existing conversation
  try {
    console.log("Prompt submitted:", submittedPrompt);
    await sendMessageViaContext(conversationId, submittedPrompt);
    setPrompt(""); // Clear input
  } catch (error) {
    console.error("Send message error:", error);
    toast.error("Failed to send message");
  }
};
```

**Flow for first message:**

```
User types message → handlePromptSubmit()
          ↓
No conversationId? Create one
          ↓
API: POST /MustardConversation/start
          ↓
Save conversationId
          ↓
SignalR: joinConversation(id)
          ↓
SignalR: sendMessage(id, prompt)
          ↓
Navigate to /content-assistant/[id]
```

---

### 2. Conversation Container (`conversation-container.tsx`)

This component handles an **existing conversation** (`/content-assistant/[conv_id]`).

#### Line 38-46: Component Props and State

```typescript
interface ConversationContainerProps {
  convId: string; // Conversation ID from URL
}

export default function ConversationContainer({ convId }: ConversationContainerProps) {
  const [prompt, setPrompt] = useState("");
  const conversationId = parseInt(convId, 10); // Convert string to number
  const [historicalMessages, setHistoricalMessages] = useState<ChatMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
```

#### Line 62-65: Clear Messages on Conversation Change

```typescript
useEffect(() => {
  clearMessages();
  // Clear SignalR messages when switching conversations
  // Prevents messages from old conversation appearing
}, [conversationId, clearMessages]);
```

#### Line 101-136: Join Conversation Effect

```typescript
useEffect(() => {
  // Line 104-110: Wait for connection
  if (!isConnected) {
    console.log(
      "Waiting for WebSocket connection before joining conversation...",
    );
    return; // Don't try to join until connected
  }

  async function initializeConversation() {
    try {
      console.log("WebSocket connected, joining conversation:", conversationId);

      // Line 118-119: Join the conversation
      await joinConversation(conversationId);
      console.log("Successfully joined conversation:", conversationId);
    } catch (error) {
      console.error("Join conversation error:", error);
      toast.error("Failed to join conversation");
    }
  }

  initializeConversation();

  // Line 130-135: Leave on unmount
  return () => {
    if (isConnected) {
      console.log("Leaving conversation:", conversationId);
      leaveConversation(conversationId);
    }
  };
}, [conversationId, isConnected, joinConversation, leaveConversation]);
```

**Why wait for `isConnected`?**

- Can't join conversation without active WebSocket
- Effect re-runs when `isConnected` changes
- When connection established, join happens automatically

#### Line 139-187: Load Historical Messages

```typescript
useEffect(() => {
  async function loadMessages() {
    try {
      setIsLoadingMessages(true);

      // Line 144-148: Fetch from API
      const apiMessages = await BentoConversationAPI.getConversationMessages(
        conversationId,
        // No limit - load all messages
      );

      // Line 151-175: Convert to ChatMessage format
      const chatMessages: ChatMessage[] = apiMessages.map((msg) => {
        // Line 153-155: Ensure timezone
        const createdAtWithTZ = msg.createdAt.endsWith("Z")
          ? msg.createdAt
          : `${msg.createdAt}Z`;
        // Some APIs return dates without timezone indicator

        return {
          id: `api-${msg.bentoMessageId}`,
          role: msg.role,
          content: msg.message,
          timestamp: new Date(createdAtWithTZ),
          isGenerating: msg.generationStatus === "Pending",
          linkedGenerationType: msg.linkedGenerationType,
          linkedGenerationId: msg.linkedGenerationId,
          bentoMessageId: msg.bentoMessageId,
          generatedContent: msg.generatedContent
            ? {
                generatedContent: msg.generatedContent.generatedContent || "",
                topic: msg.generatedContent.topic,
                tone: msg.generatedContent.tone,
                wordCount: msg.generatedContent.wordCount,
              }
            : undefined,
        };
      });

      setHistoricalMessages(chatMessages);
    } catch (error) {
      console.error("Failed to load messages:", error);
      toast.error("Failed to load conversation history");
    } finally {
      setIsLoadingMessages(false);
    }
  }

  loadMessages();
}, [conversationId]);
```

**Two sources of messages:**

1. **Historical**: Loaded from database via REST API
2. **Real-time**: Received via SignalR WebSocket

#### Line 190-194: Merge Messages

```typescript
const allMessages = useMemo(() => {
  return [...historicalMessages, ...signalRMessages].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
  );
}, [historicalMessages, signalRMessages]);
// Combine and sort by timestamp
// useMemo = only recalculate when dependencies change
```

**Why merge?**

```
Page loads → Load historical from DB
          ↓
User sends message → Comes via SignalR
          ↓
Need to show both in chronological order
```

#### Line 206-377: Convert to UI Message Format

This huge section converts database messages to UI-friendly format.

```typescript
const messages: Message[] = allMessages
  .filter((msg, index, array) => {
    // Line 208-209: Filter system messages
    if (msg.role === "system") return false;

    // Line 212-213: Filter "Joined conversation" messages
    if (msg.content.toLowerCase().includes("joined conversation")) return false;

    // Line 217-227: Filter initial assistant greeting
    if (msg.role === "assistant") {
      const hasUserMessageBefore = array
        .slice(0, index)
        .some((m) => m.role === "user");

      if (!hasUserMessageBefore) {
        return false;
        // Don't show assistant message before any user message
      }
    }

    return true;
  })
  .map((msg) => {
    // Line 232-244: Base message structure
    const baseMessage = {
      id: msg.id,
      role: (msg.role === "assistant" ? "assistant" : "user") as
        | "user"
        | "assistant",
      content: msg.content,
      timestamp: new Date(msg.timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      bentoMessageId: msg.bentoMessageId,
      isGenerating: msg.isGenerating,
    };

    // Line 247-260: Facebook post
    if (msg.linkedGenerationType === "Post") {
      const postContent = msg.generatedContent?.generatedContent || msg.content;

      return {
        ...baseMessage,
        content: "", // Clear to avoid duplication
        facebookPostPreview: {
          content: postContent,
          customPostGeneratorId: msg.linkedGenerationId || undefined,
        },
      };
    }

    // Line 264-318: Instagram post (Image)
    const isImageType = msg.linkedGenerationType?.toLowerCase() === "image";

    if (isImageType) {
      // Priority 1: Use url from ContentReadyResponse
      const imageUrl = msg.url || (msg.urls && msg.urls[0]);

      if (imageUrl) {
        const caption = msg.content || "";

        return {
          ...baseMessage,
          content: "",
          instagramPreview: {
            imageUrl: imageUrl,
            caption: caption,
            customPostGeneratorId: msg.linkedGenerationId || undefined,
          },
        };
      }

      // Priority 2: Parse JSON from message
      const parsedContent = parseMessageContent(msg.content);

      if (parsedContent && parsedContent.ImageUrls && parsedContent.Caption) {
        const fallbackImageUrl = Array.isArray(parsedContent.ImageUrls)
          ? parsedContent.ImageUrls[0]
          : parsedContent.ImageUrls;

        return {
          ...baseMessage,
          content: "",
          instagramPreview: {
            imageUrl: fallbackImageUrl,
            caption: parsedContent.Caption,
            customPostGeneratorId: msg.linkedGenerationId || undefined,
          },
        };
      }

      // Priority 3: Fallback
      if (msg.generatedContent) {
        return {
          ...baseMessage,
          content: "",
          instagramPreview: {
            imageUrl:
              "https://images.unsplash.com/photo-1610513320995-1ad4bbf25e55?w=600&h=600&fit=crop",
            caption: msg.generatedContent.generatedContent || "",
            customPostGeneratorId: msg.linkedGenerationId || undefined,
          },
        };
      }
    }

    // Line 321-360: Instagram Reel
    if (msg.linkedGenerationType?.toLowerCase() === "reel") {
      // Similar multi-priority approach...
    }

    return baseMessage; // Default: plain text message
  });
```

**Why multiple priorities?**

- Historical messages (from DB) have different structure than real-time messages
- Need to handle both formats correctly
- Graceful fallback if data is missing

---

## Hooks & Context

### useSignalR Hook (`hooks/use-signalr.ts`)

This is an **alternative** to using SignalRContext. Provides more flexibility for custom implementations.

```typescript
interface UseSignalROptions {
  conversationId?: number;
  autoConnect?: boolean; // Auto-connect on mount
  onMessageReceived?: (response: MessageReceivedResponse) => void;
  onContentReady?: (data: ContentReadyResponse) => void;
  onGenerationFailed?: (data: GenerationFailedResponse) => void;
  onTypingIndicator?: (data: TypingIndicatorResponse) => void;
  onError?: (error: ErrorResponse) => void;
}

export function useSignalR(options: UseSignalROptions = {}): UseSignalRReturn {
  // Similar to SignalRContext but as a hook
  // Can be used without Provider
  // Each component gets its own state
}
```

**Context vs Hook:**

| Feature    | SignalRContext                         | useSignalR Hook                      |
| ---------- | -------------------------------------- | ------------------------------------ |
| Connection | Shared (one for all components)        | Separate per component               |
| State      | Global (all components see same state) | Local (each component has own state) |
| Use case   | Most pages                             | Special cases needing isolation      |

We primarily use **SignalRContext** in this app.

---

## API Services

### Aisha Conversation API (`services/aisha-conversation-api.ts`)

This handles **REST API** calls (not SignalR).

```typescript
export class BentoConversationAPI {
  /**
   * Create a new conversation
   */
  static async createConversation(
    title: string,
  ): Promise<CreateConversationResponse> {
    const request: CreateConversationRequest = {
      conversationTitle: title,
    };

    const response = await api.post<CreateConversationResponse>(
      "/MustardConversation/start",
      request,
    );

    return response.data;
  }
  // POST /api/MustardConversation/start
  // Returns: { isSuccess: true, id: 123 }

  /**
   * Get all conversations
   */
  static async getConversations(
    pageNumber: number = 1,
    pageSize: number = 100,
  ): Promise<ConversationListItem[]> {
    const response = await api.get<ConversationListItem[]>(
      "/MustardConversation",
      {
        params: {
          PageNumber: pageNumber,
          PageSize: pageSize,
        },
      },
    );

    return response.data;
  }
  // GET /api/MustardConversation?PageNumber=1&PageSize=100
  // Returns: Array of conversations

  /**
   * Get messages for a conversation
   */
  static async getConversationMessages(
    conversationId: number,
    limit?: number,
  ): Promise<BentoMessage[]> {
    const response = await api.get<BentoMessage[]>(
      `/MustardConversation/${conversationId}/messages`,
      {
        params: limit ? { limit } : undefined,
      },
    );

    return response.data;
  }
  // GET /api/MustardConversation/123/messages
  // Returns: Array of messages

  /**
   * Update message caption
   */
  static async updateMessageCaption(
    bentoMessageId: number,
    caption: string,
  ): Promise<void> {
    await api.put("/MustardMessage", {
      bentoMessageId,
      caption,
    });
  }
  // PUT /api/MustardMessage
  // Body: { bentoMessageId: 456, caption: "New caption" }
}
```

**REST API vs SignalR:**

| Purpose                  | Use REST API           | Use SignalR          |
| ------------------------ | ---------------------- | -------------------- |
| Create conversation      | ✅ POST /start         | ❌                   |
| Load historical messages | ✅ GET /messages       | ❌                   |
| Send real-time message   | ❌                     | ✅ SendMessage()     |
| Receive AI response      | ❌                     | ✅ OnMessageReceived |
| Update caption           | ✅ PUT /MustardMessage | ❌                   |

---

## Type Definitions

### Connection States (`types/aisha-chat.ts`)

```typescript
export enum ConnectionState {
  DISCONNECTED = "Disconnected",
  CONNECTING = "Connecting",
  CONNECTED = "Connected",
  RECONNECTING = "Reconnecting",
  DISCONNECTING = "Disconnecting",
}
```

**State transitions:**

```
DISCONNECTED → CONNECTING → CONNECTED
                   ↓             ↓
              DISCONNECTED   RECONNECTING
                                ↓
                           CONNECTED
```

### Message Types

```typescript
// Message from backend via SignalR
export interface MessageReceivedResponse {
  message: string; // The actual message content
  createdAt: string; // ISO timestamp
  role: "user" | "assistant" | "system";
  messageId?: number; // Database ID
  generationStatus?: GenerationStatus; // If generating content
  linkedGenerationType?: string | null; // "Image", "Post", "Reel"
  linkedGenerationId?: number | null; // ID of generated content
}

// Content generation complete
export interface ContentReadyResponse {
  type: string; // "Image", "Post", "Reel"
  generationId: string;
  content?: GeneratedContent | object;
  url?: string; // Single URL (video or image)
  urls?: string[]; // Multiple URLs (carousel)
  thumbnailUrl?: string; // Video thumbnail
  linkedGenerationType?: string | null;
  linkedGenerationId?: number | null;
}

// Chat message for UI
export interface ChatMessage {
  id: string; // Unique ID for React keys
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  generatedContent?: GeneratedContent; // Structured content
  isGenerating?: boolean; // Still generating
  url?: string;
  urls?: string[];
  thumbnailUrl?: string;
  linkedGenerationType?: string | null;
  linkedGenerationId?: number | null;
  bentoMessageId?: number; // Database ID
}
```

---

## Message Flow

### Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER SENDS MESSAGE                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. handlePromptSubmit() in ContentAssistantContainer           │
│    - Creates conversation if needed (REST API)                  │
│    - Adds optimistic user message to UI                         │
│    - Calls sendMessageViaContext()                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. SignalRContext.sendMessage()                                 │
│    - Adds user message to messages state                        │
│    - Calls serviceRef.current.sendMessage()                     │
│    - Sets isTyping = true                                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. SignalRService.sendMessage()                                 │
│    - connection.invoke("SendMessage", conversationId, message)  │
│    - Sends via WebSocket to backend                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. BACKEND: BentoHub.SendMessage()                            │
│    - Receives message via SignalR                               │
│    - Saves user message to database                             │
│    - Extracts intent using AI (e.g., "generate_instagram_post") │
│    - Triggers async content generation                          │
│    - Sends TypingIndicator(true) to frontend                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. FRONTEND: Receives Agent Progress & Tokens                   │
│    - SignalRService receives "OnAgentProgress"                  │
│    - SignalRService receives "OnAgentStreamToken"               │
│    - Context updates agentProgress and starts streaming text    │
│    - UI showing "Thinking Process" and word-by-word text        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. FRONTEND: Receives Agent Complete                            │
│    - SignalRService receives "OnAgentComplete"                  │
│    - Context finalizes the message and stops isStreaming        │
│    - "Thinking Process" is now a persistent history log         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 7. BACKEND: Sends OnContentReady                                │
│    - Content generation fully complete                          │
│    - Includes URL to generated image / Reel / Post              │
│    - Sends to frontend via SignalR                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ 8. FRONTEND: Receives OnContentReady                            │
│     - Context updates the message with the final media          │
│     - UI shows Instagram post preview card                      │
│     - Toast notification "Content generated successfully!"      │
└─────────────────────────────────────────────────────────────────┘
```

---

## Common Patterns

### 1. Optimistic Updates

```typescript
const sendMessage = async (message: string) => {
  // 1. Add message to UI immediately
  const optimisticMessage = {
    id: `temp-${Date.now()}`,
    content: message,
    role: "user",
  };
  setMessages((prev) => [...prev, optimisticMessage]);

  try {
    // 2. Send to server
    await api.sendMessage(message);
    // Server will send back via SignalR
  } catch (error) {
    // 3. Remove optimistic message on error
    setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
    toast.error("Failed to send message");
  }
};
```

**Why?**

- Feels instant to user
- Better UX than waiting for server
- Remove if fails

### 2. Event Subscription Pattern

```typescript
useEffect(() => {
  // Subscribe
  const unsubscribe = service.on("eventName", (data) => {
    console.log("Event:", data);
  });

  // Cleanup
  return () => {
    unsubscribe();
  };
}, []);
```

**Always cleanup!**

- Prevents memory leaks
- Removes old listeners
- Essential in React

### 3. Singleton Service Pattern

```typescript
// signalr-service.ts
let signalRServiceInstance: SignalRService | null = null;

export function getSignalRService(apiUrl?: string): SignalRService {
  if (!signalRServiceInstance) {
    signalRServiceInstance = new SignalRService(apiUrl);
  }
  return signalRServiceInstance;
}
```

**Why?**

- Only one SignalR connection for entire app
- Multiple connections = waste resources
- Shared state across components

### 4. Exponential Backoff

```typescript
nextRetryDelayInMilliseconds: (retryContext) => {
  if (retryContext.previousRetryCount >= 5) {
    return null; // Stop trying
  }

  return Math.min(1000 * Math.pow(2, retryContext.previousRetryCount), 60000);
  // 1s, 2s, 4s, 8s, 16s, ...max 60s
};
```

**Why?**

- Don't hammer server immediately after failure
- Give server time to recover
- Gradually increase delay

---

## Troubleshooting

### Connection Issues

**Problem: "SignalR connection not established"**

```typescript
// Check:
1. Is backend running?
2. Is WebSocket URL correct?
3. Is authentication token valid?
4. Check browser console for errors
5. Check Network tab for WebSocket connection

// Debug:
console.log('Hub URL:', this.hubUrl);
console.log('Token:', ManageAuthToken.getToken());
console.log('Connection state:', this.connection?.state);
```

**Problem: Connection keeps dropping**

```typescript
// Increase timeouts:
.withServerTimeout(120000) // 2 minutes
.withKeepAliveInterval(60000) // 1 minute

// Check:
1. Network stability
2. Server timeout settings
3. Reverse proxy (nginx) timeout settings
```

### Message Issues

**Problem: Messages not appearing**

```typescript
// Check:
1. Is conversation joined? console.log(currentConversationId)
2. Are event handlers setup? Check unsubscribersRef
3. Is SignalR connected? Check connectionState
4. Check browser console for errors

// Debug:
console.log('All messages:', allMessages);
console.log('Historical:', historicalMessages);
console.log('SignalR:', signalRMessages);
```

**Problem: Duplicate messages**

```typescript
// Likely causes:
1. Multiple event subscriptions
2. Not cleaning up on unmount
3. Multiple components subscribing

// Fix: Ensure cleanup
useEffect(() => {
  const unsub = service.on('event', handler);
  return () => unsub(); // IMPORTANT!
}, []);
```

### State Issues

**Problem: State not updating**

```typescript
// Wrong:
messages.push(newMessage); // Mutating state
setMessages(messages);

// Right:
setMessages((prev) => [...prev, newMessage]); // New array
```

**Problem: "Can't perform state update on unmounted component"**

```typescript
// Fix with mounted flag:
useEffect(() => {
  let mounted = true;

  async function fetchData() {
    const data = await api.getData();
    if (mounted) {
      // Check before setState
      setData(data);
    }
  }

  fetchData();

  return () => {
    mounted = false; // Cleanup
  };
}, []);
```

---

## Dependencies Used

From `package.json`:

```json
{
  "@microsoft/signalr": "^9.0.6", // SignalR client library
  "axios": "^1.9.0", // HTTP client for REST API
  "sonner": "^2.0.3", // Toast notifications
  "next": "15.3.1", // React framework
  "react": "^19.0.0" // React library
}
```

### What each dependency does:

- **@microsoft/signalr**: Official SignalR client for JavaScript/TypeScript
- **axios**: Makes HTTP requests easier (handles auth, errors, etc.)
- **sonner**: Beautiful toast notifications ("Message sent!", "Error!", etc.)
- **next**: React framework with routing, server-side rendering
- **react**: Core React library for building UI

---

## Key Takeaways for Juniors

### 1. Understand the Layers

```
UI Components (what user sees)
       ↓
Context/Hooks (state management)
       ↓
Service Layer (business logic)
       ↓
SignalR/API (communication)
       ↓
Backend (server)
```

### 2. Always Clean Up

```typescript
useEffect(() => {
  // Setup
  const subscription = subscribe();

  return () => {
    // ALWAYS cleanup!
    subscription.unsubscribe();
  };
}, []);
```

### 3. Never Mutate State

```typescript
// ❌ Wrong
array.push(item);
setState(array);

// ✅ Right
setState((prev) => [...prev, item]);
```

### 4. Check Connection Before Actions

```typescript
if (!isConnected) {
  toast.error("Not connected");
  return;
}
// Proceed with action...
```

### 5. Use TypeScript Types

```typescript
// Types prevent bugs!
const message: ChatMessage = {
  id: "123",
  role: "user", // TypeScript ensures only 'user' | 'assistant' | 'system'
  content: "Hello",
  timestamp: new Date(),
};
```

---

## Next Steps

1. **Read the code**: Open each file and trace execution
2. **Add console.logs**: See data flowing through system
3. **Experiment**: Try breaking things to understand them
4. **Build features**: Add new message types, improve UI
5. **Debug**: Use browser DevTools Network/Console tabs

---

## Glossary

- **WebSocket**: Persistent two-way communication channel
- **Hub**: SignalR server endpoint
- **Invoke**: Call server method from client
- **On**: Listen for server events
- **Optimistic Update**: Show UI change before server confirms
- **Singleton**: Class with only one instance
- **Context**: React pattern for sharing state
- **Hook**: React function that provides functionality
- **Effect**: Code that runs on component lifecycle events
- **State**: Data that causes re-render when changed
- **Ref**: Persistent value that doesn't cause re-render
- **Memoization**: Caching computed values

---

**End of Documentation**

You now have a complete understanding of the Aisha AI Content Assistant!
