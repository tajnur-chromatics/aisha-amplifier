# Aisha AI Chat - Developer Guide

Documentation for app developers integrating with Aisha AI Chat.

---

## Overview

Aisha AI Chat provides real-time AI assistant capabilities for social media content generation. Users can chat with an AI to create, preview, publish, and schedule posts across platforms.

**Key Capabilities:**
- Real-time message streaming via WebSocket
- AI content generation (text posts, images, reels)
- Progress tracking with "Thinking Process" visibility
- Publish directly to Facebook, Instagram, TikTok
- Schedule posts for later publishing

---

## Data Types

### Conversation

```typescript
interface Conversation {
  mustardConversationId: number;      // Unique conversation ID
  conversationTitle: string;            // User-defined title
  createdAt: string;                   // ISO timestamp
  updatedAt?: string;
  brandMode: boolean;                  // AI tailors to brand voice
}
```

### Conversation List Item

```typescript
interface ConversationListItem {
  mustardConversationId: number;
  conversationTitle: string;
  status: string;
  messageCount: number;
  lastActivityAt: string;
  totalGenerationsTriggered?: number;
  successfulGenerations?: number;
  failedGenerations?: number;
}
```

### Message

```typescript
interface BentoMessage {
  mustardMessageId: number;
  conversationId: number;
  role: "user" | "assistant";
  message: string;                     // Message content (markdown supported)
  extractedIntent: string | null;       // Detected user intent
  extractedParametersJson: string | null;
  actionTriggered: string | null;      // Action triggered (e.g., "generate_post")
  linkedGenerationId: number | null;  // Linked content generation ID
  linkedGenerationType: string | null; // "Post" | "Image" | "Reel"
  generationStatus: "Pending" | "InProgress" | "Completed" | "Failed" | "Cancelled" | null;
  createdAt: string;
}
```

### Generated Content

```typescript
interface GeneratedContent {
  generatedContent: string;             // The generated text/media
  topic?: string;
  tone?: string;                        // "Professional", "Casual", etc.
  wordCount?: number;
  platform?: string[];                 // Target platforms
  sentimentAnalysis?: {
    overall: string;
    positivity: number;
    negativity: number;
    neutrality: number;
    emotions?: string[];
  };
  hashtags?: string[];
  keywords?: string[];
}
```

### AI Response

```typescript
interface AIResponse {
  messageId: number;
  role: "assistant";
  message: string;                     // AI response text
  generatedContent?: GeneratedContent; // Generated content (if any)
  generationStatus?: "Pending" | "Processing" | "Completed" | "Failed";
  bentoAIContentId?: number;           // ID of generated content
  linkedGenerationType?: string;       // "Post" | "Image" | "Reel"
  linkedGenerationId?: number;
}
```

### Content Ready (SignalR Event)

```typescript
interface ContentReadyEvent {
  conversationId: number;
  messageId: number;
  bentoAIContentId?: number;
  contentType: 0 | 1 | 2;             // 0=Post, 1=Image, 2=Reel
  textContent?: string;
  mediaUrl?: string;
  postSentiment?: string;
  engagementScore?: number;
  completedAt?: string;
}
```

### Agent Progress Step

```typescript
interface AgentProgressStep {
  stepIndex: number;
  step: string;                         // Step description
  detail?: string;
  uiAction?: {
    type: "open_content_editor" | "open_analytics_page" | "open_scheduler";
    entity_id: number | null;
  };
  totalSteps?: number;
}
```

---

## API Methods

### Conversation Management

All conversation APIs require `brandId` query parameter.

#### Create Conversation
```
POST /BentoConversation/start
Body: { brandId: string, brandMode: boolean, conversationTitle?: string }
Returns: { isSuccess: boolean, id: number }
```

#### List Conversations
```
GET /BentoConversation?BrandId={brandId}&PageNumber=1&PageSize=15
Returns: ConversationListItem[]
Header: X-Pagination - Pagination metadata
```

#### Get Conversation
```
GET /BentoConversation/{conversationId}
Returns: Conversation
```

#### Get Messages
```
GET /BentoConversation/{conversationId}/messages
Returns: BentoMessage[]
Optional: ?limit={number}
```

#### Update Conversation
```
PUT /BentoConversation
Body: { mustardConversationId, conversationTitle, brandId, status? }
```

#### Delete Conversation
```
DELETE /BentoConversation/{conversationId}
Returns: { message: string }
```

#### Archive Conversation
```
PUT /BentoConversation/{conversationId}/archive
Returns: { message: string }
```

#### Update Brand Mode
```
PUT /BentoConversation/{conversationId}/brand-mode
Body: { brandMode: boolean }
```

---

## Real-time Events (SignalR)

### Connection State

```typescript
enum ConnectionState {
  DISCONNECTED = "Disconnected",
  CONNECTING = "Connecting",
  CONNECTED = "Connected",
  RECONNECTING = "Reconnecting",
  DISCONNECTING = "Disconnecting"
}
```

### Subscribe to Events

Connect to `/hubs/aisha` with JWT Bearer token.

#### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `AgentStreamToken` | `{ conversationId, token, isComplete }` | Token-by-token streaming |
| `AgentProgress` | `AgentProgressStep` | Step-by-step execution |
| `AgentComplete` | `{ conversationId, finalMessage, summary, contentData }` | Generation complete |
| `AgentError` | `{ conversationId, message }` | Generation error |
| `ContentReady` | `ContentReadyEvent` | Content generation finished |
| `GenerationFailed` | `{ conversationId, messageId, error, canRetry }` | Generation failed |
| `GenerationCancelled` | `{ messageId, message }` | Generation cancelled |
| `TypingIndicator` | `{ conversationId, isTyping }` | AI typing status |
| `ProgressUpdate` | `{ conversationId, stage, message }` | Stage progress (1-4) |
| `OnGenerationProgress` | `{ conversationId, type, status, progressPercentage }` | Detailed progress |

### SignalR Event Types

#### AgentStreamToken

```typescript
interface AgentStreamTokenResponse {
  userId: number;
  conversationId: number;
  token: string;                    // Individual token from AI response
  isComplete: boolean;              // True when stream finishes
}
```

#### AgentProgress

```typescript
interface AgentProgressStep {
  stepIndex: number;
  step: string;                     // Step description (e.g., "Analyzing content")
  detail?: string;                  // Additional details
  uiAction?: {
    type: "open_content_editor" | "open_analytics_page" | "open_scheduler";
    entity_id: number | null;       // Related entity ID
  };
  totalSteps?: number;              // Total steps in this generation
  conversationId?: number;
}
```

#### AgentComplete

```typescript
interface AgentCompleteResponse {
  userId: number;
  conversationId: number;
  finalMessage: string;              // Final AI response text
  summary?: {
    stepsCompleted: number;
    toolsUsed: string[];             // Tools called during execution
  };
  contentData?: {
    bentoAIContentId: number;
    contentType: "Post" | "Image" | "Reel";
    textContent: string | null;
    mediaUrl: string | null;
  };
}
```

#### AgentError

```typescript
interface AgentErrorResponse {
  userId: number;
  conversationId: number;
  message: string;                  // Error description
}
```

#### ContentReady

```typescript
interface ContentReadyResponse {
  conversationId?: number;
  messageId?: number;
  bentoAIContentId?: number;         // Generated content ID
  contentType?: 0 | 1 | 2;          // 0=Post, 1=Image, 2=Reel
  textContent?: string;
  mediaUrl?: string;
  postSentiment?: string;
  engagementScore?: number;
  error?: string | null;
  completedAt?: string;
}
```

#### GenerationFailed

```typescript
interface GenerationFailedResponse {
  conversationId: number;
  messageId: number;
  error: string;
  canRetry: boolean;                 // Whether user can retry generation
}
```

#### GenerationCancelled

```typescript
interface GenerationCancelledResponse {
  conversationId: number;
  messageId: number;
  message: string;
}
```

#### TypingIndicator

```typescript
interface TypingIndicatorResponse {
  conversationId: number;
  isTyping: boolean;                // true = AI is typing, false = stopped
}
```

#### ProgressUpdate

```typescript
interface ProgressStage {
  LoadingContext = 1;               // Loading brand data and history
  AnalyzingIntent = 2;             // Understanding user intent
  RetrievingData = 3;               // Fetching relevant data
  PreparingResponse = 4;            // Generating response
}

interface ProgressUpdateResponse {
  userId: number;
  conversationId: number;
  stage: ProgressStage;              // 1-4
  message: string;                  // Stage description
}
```

#### OnGenerationProgress

```typescript
interface GenerationProgressResponse {
  conversationId: number;
  messageId: number;
  type: "Post" | "Image" | "Reel";
  generationId: number;
  status: "Queued" | "Processing" | "Rendering" | "Finalizing";
  progressPercentage: number | null; // 0-100
  currentStep: string | null;
  estimatedTimeRemaining: string | null;
}
```

#### Client → Server Methods

| Method | Parameters | Description |
|--------|------------|-------------|
| `JoinConversation` | `(conversationId)` | Subscribe to conversation events |
| `LeaveConversation` | `(conversationId)` | Unsubscribe |
| `SendMessage` | `(conversationId, message)` | Send user message |
| `RegenerateResponse` | `(conversationId, messageId)` | Regenerate AI response |
| `CancelGeneration` | `(conversationId, messageId)` | Cancel ongoing generation |

---

## Business Logic

### Content Generation Flow

1. **User sends message** → `SendMessage(conversationId, message)`
2. **AI starts processing** → `TypingIndicator(true)` + `AgentProgress` events
3. **Streaming response** → `AgentStreamToken` events populate message
4. **Content ready** → `ContentReady` event with generated content
5. **Agent complete** → `AgentComplete` event with summary

### Brand Mode

When `brandMode: true`, the AI tailors responses to:
- Brand's tone and style
- Brand's target audience
- Brand's content preferences
- Brand's connected social pages

Toggle via `PUT /BentoConversation/{id}/brand-mode`.

### Publish & Schedule

Generated content can be:
- **Published immediately** → Direct post to connected social page
- **Scheduled** → Queue for future posting
- **Saved to library** → Store for later use

Supported platforms: Facebook, Instagram, TikTok

### Content Types

| Type | Description | Supports |
|------|-------------|----------|
| Post (0) | Text-based social post | Text, hashtags, mentions |
| Image (1) | Image with caption | Generated or uploaded image |
| Reel (2) | Video/Reel content | Video generation + captions |

### Progress Stages

| Stage | Value | Description |
|-------|-------|-------------|
| LoadingContext | 1 | Loading brand data, past conversations |
| AnalyzingIntent | 2 | Understanding user intent |
| RetrievingData | 3 | Fetching relevant data |
| PreparingResponse | 4 | Generating response |

---

## Integration Checklist

1. **Authenticate** → Obtain JWT Bearer token
2. **Connect SignalR** → WebSocket to `/hubs/aisha` with token
3. **Create/Load Conversation** → Use REST API
4. **Join Conversation** → Call `JoinConversation` on SignalR
5. **Send Messages** → Call `SendMessage` on SignalR
6. **Handle Events** → Subscribe to `AgentProgress`, `ContentReady`, etc.
7. **Display Thinking Process** → Show agent steps to user
8. **Publish/Schedule** → Use publish dialogs when content ready

---

## Error Handling

| Scenario | Handling |
|----------|----------|
| Connection lost | Auto-reconnect with exponential backoff (5 attempts) |
| Generation failed | Show error + "Retry" button if `canRetry: true` |
| Token expired | Re-authenticate and reconnect |
| Rate limit | Queue requests, show user feedback |

---

## Related APIs

- **Aisha Scheduler** (`features/aisha-scheduler/`) → Schedule generated content
- **Aisha AI Content** (`features/aisha-ai-content/`) → Manage saved content
- **Social Connections** → Connect Facebook, Instagram, TikTok accounts