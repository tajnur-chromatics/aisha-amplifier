# Aisha SignalR Hub Events — Server → Client

> **Source of truth:** `IBentoSignalRHub.cs`, `BentoSignalRHub.cs`, and related DTOs in Mustard.Service  
> **Hub class:** `BentoSignalRHub` (authorized, group-based per conversation)  
> **Last updated:** 2026-03-17

---

## Table of Contents

| # | Hub Method | DTO | Description |
|---|-----------|-----|-------------|
| 1 | `OnMessageReceived` | `ChatResponseDto` | Chat message from assistant |
| 2 | `OnContentReady` | `ContentReadyEventDto` | Generated content is ready |
| 3 | `OnGenerationFailed` | `GenerationFailedEventDto` | Content generation failed |
| 4 | `OnGenerationCancelled` | `GenerationCancelledEventDto` | Generation was cancelled |
| 5 | `TypingIndicator` | `TypingIndicatorDto` | AI is typing |
| 6 | `ProgressUpdate` | `BentoChatProgressDto` | Stage-based progress |
| 7 | `Error` | `ErrorEventDto` | General error |
| 8 | `JoinedConversation` | `ConversationEventDto` | User joined a conversation room |
| 9 | `LeftConversation` | `ConversationEventDto` | User left a conversation room |
| 10 | `AgentProgress` | `AgentProgressDto` | Step-by-step agent execution updates |
| 11 | `AgentComplete` | `AgentCompleteDto` | Agent finished executing |
| 12 | `AgentError` | `AgentErrorDto` | Agent execution error |
| 13 | `AgentStreamToken` | `AgentStreamTokenDto` | Token-by-token streaming response |
| 14 | `OnGenerationProgress` | `GenerationProgressEventDto` | Generation progress status update |

---

## 1. OnMessageReceived

Final chat response from the assistant. Sent to the **conversation group** after agent execution completes. Skipped if the response was already streamed via `AgentStreamToken` (`Streamed` flag, server-only).

**DTO:** `ChatResponseDto`

```
{
  messageId:         number | null       // DB message ID
  role:              string              // "assistant" (always for server→client)
  message:           string              // The response text
  data:              object | null       // Arbitrary payload (e.g. follow-up queries)
  actionTriggered:   string | null       // Action name if a tool was invoked
  requiresMoreInfo:  boolean             // true = agent needs more info from user
  nextQuestion:      string | null       // Clarification question when requiresMoreInfo is true
  generationStatus:  GenerationStatusDto | null
  createdAt:         string              // ISO 8601 datetime
}
```

**Nested: `GenerationStatusDto`**
```
{
  status:         string          // "Pending" | "Processing" | "Completed" | "Failed"
  type:           string | null   // "Post" | "Image" | "Reel"
  generationId:   number | null   // ID of the generation entity
  estimatedTime:  string | null   // Human-readable estimate
  error:          string | null   // Error message if failed
  content:        object | null   // Generated content payload (shape varies by type)
}
```

**Sample:**
```json
{
  "messageId": 1234,
  "role": "assistant",
  "message": "Here's a social media post about your product launch!",
  "data": {
    "aiFollowupQueries": ["Want me to create an image for this?"],
    "userFollowupQueries": ["Make it shorter", "Add hashtags"]
  },
  "actionTriggered": "generate_text_content",
  "requiresMoreInfo": false,
  "nextQuestion": null,
  "generationStatus": {
    "status": "Completed",
    "type": "Post",
    "generationId": 890,
    "estimatedTime": null,
    "error": null,
    "content": {
      "generatedContent": "🚀 Exciting news! Our new product is here...",
      "topic": "Product Launch",
      "tone": "Excited"
    }
  },
  "createdAt": "2026-03-17T10:30:00Z"
}
```

---

## 2. OnContentReady

Fired when a content generation pipeline completes (image, video, or text). Sent to the **conversation group**.

**DTO:** `ContentReadyEventDto`

```
{
  conversationId:   number              // Conversation ID
  messageId:        number              // Originating message ID
  bentoAIContentId: number              // ID of the saved BentoAIContent entity
  contentType:      number              // Enum: 0 = Text, 1 = Image, 2 = Video
  textContent:      string | null       // Generated text/caption
  mediaUrl:         string | null       // URL to generated image/video
  postSentiment:    string | null       // Detected sentiment (e.g. "Positive", "Neutral")
  engagementScore:  number | null       // Predicted engagement score (0-100)
  error:            string | null       // Error if partially failed
  completedAt:      string              // ISO 8601 datetime
}
```

**`contentType` enum values:**
| Value | Label |
|-------|-------|
| 0 | Text |
| 1 | Image |
| 2 | Video |

**Sample:**
```json
{
  "conversationId": 567,
  "messageId": 1234,
  "bentoAIContentId": 4521,
  "contentType": 1,
  "textContent": "Your brand in the spotlight ✨ #ProductLaunch",
  "mediaUrl": "https://storage.aisha.ai/generated/img_4521.png",
  "postSentiment": "Positive",
  "engagementScore": 78,
  "error": null,
  "completedAt": "2026-03-17T10:31:15Z"
}
```

---

## 3. OnGenerationFailed

Fired when content generation fails completely. Sent to the **conversation group**.

**DTO:** `GenerationFailedEventDto`

```
{
  conversationId:  number       // Conversation ID
  messageId:       number       // Originating message ID
  error:           string       // Error description
  canRetry:        boolean      // Whether the user can retry
}
```

**Sample:**
```json
{
  "conversationId": 567,
  "messageId": 1234,
  "error": "Image generation quota exceeded. Please upgrade your plan.",
  "canRetry": false
}
```

---

## 4. OnGenerationCancelled

Fired when a user successfully cancels an in-progress generation. Sent to the **conversation group**.

**DTO:** `GenerationCancelledEventDto`

```
{
  conversationId:  number       // Conversation ID
  messageId:       number       // The cancelled message ID
  message:         string       // Confirmation message
}
```

**Sample:**
```json
{
  "conversationId": 567,
  "messageId": 1234,
  "message": "Generation cancelled successfully."
}
```

---

## 5. TypingIndicator

Signals the AI is typing / stopped typing. Sent to the **caller** or **user** (by userId).

**DTO:** `TypingIndicatorDto`

```
{
  conversationId:  number       // Conversation ID
  isTyping:        boolean      // true = started typing, false = stopped
}
```

**Sample:**
```json
{
  "conversationId": 567,
  "isTyping": true
}
```

---

## 6. ProgressUpdate

Stage-based progress during chat processing (pre-agent flow). Sent to the **user** (by userId).

**DTO:** `BentoChatProgressDto`

```
{
  userId:          number                // Target user ID
  conversationId:  number                // Conversation ID
  stage:           number                // ProgressStage enum value
  message:         string                // Human-readable progress text
}
```

**`ProgressStage` enum values:**
| Value | Name | Serialized As |
|-------|------|---------------|
| 1 | LoadingContext | `"Loading Context"` |
| 2 | AnalyzingIntent | `"Analyzing Intent"` |
| 3 | RetrievingData | `"Retrieving Data"` |
| 4 | PreparingResponse | `"Preparing Response"` |

**Sample:**
```json
{
  "userId": 42,
  "conversationId": 567,
  "stage": 2,
  "message": "Analyzing your request..."
}
```

---

## 7. Error

General-purpose error event. Sent to the **caller**.

**DTO:** `ErrorEventDto`

```
{
  message:  string           // User-facing error message
  error:    string | null    // Technical error detail (may be null)
}
```

**Sample:**
```json
{
  "message": "Failed to join conversation",
  "error": "Conversation not found or access denied"
}
```

---

## 8. JoinedConversation

Confirmation that the user successfully joined a conversation SignalR group. Sent to the **caller**.

**DTO:** `ConversationEventDto`

```
{
  conversationId:  number    // The conversation that was joined
}
```

**Sample:**
```json
{
  "conversationId": 567
}
```

---

## 9. LeftConversation

Confirmation that the user left a conversation SignalR group. Sent to the **caller**.

**DTO:** `ConversationEventDto`

```
{
  conversationId:  number    // The conversation that was left
}
```

**Sample:**
```json
{
  "conversationId": 567
}
```

---

## 10. AgentProgress

Real-time step-by-step updates during agent plan execution. Fired once per step. Sent to the **user** (by userId).

**DTO:** `AgentProgressDto`

```
{
  userId:          number               // Target user ID
  conversationId:  number               // Conversation ID
  stepIndex:       number               // Zero-based current step index
  totalSteps:      number               // Total planned steps
  step:            string               // Short label: "Analyzing your posts..."
  detail:          string               // Result insight: "Found: images outperform text 3x"
  uiAction:        AgentUiAction | null // Optional FE navigation signal
}
```

**Nested: `AgentUiAction`**
```
{
  type:       string          // "open_content_editor" | "open_analytics_page" | "open_scheduler"
  entity_id:  number | null   // Related entity ID (content ID, schedule ID, etc.)
}
```

**Sample:**
```json
{
  "userId": 42,
  "conversationId": 567,
  "stepIndex": 1,
  "totalSteps": 4,
  "step": "Generating image for your product launch...",
  "detail": "Created a vibrant product showcase image with brand colors.",
  "uiAction": {
    "type": "open_content_editor",
    "entity_id": 4521
  }
}
```

---

## 11. AgentComplete

Fired once when the agent finishes all steps and synthesis is complete. Sent to the **user** (by userId).

**DTO:** `AgentCompleteDto`

```
{
  userId:          number               // Target user ID
  conversationId:  number               // Conversation ID
  finalMessage:    string               // Synthesized final response text
  summary:         object | null        // Optional execution summary
  contentData:     object | null        // Flat content data for content cards (null for non-content turns)
}
```

**Sample (content turn):**
```json
{
  "userId": 42,
  "conversationId": 567,
  "finalMessage": "I've created a product launch post with an eye-catching image. Here's what I put together...",
  "summary": {
    "stepsCompleted": 3,
    "toolsUsed": ["get_brand_context", "generate_text_content", "generate_image_content"]
  },
  "contentData": {
    "bentoAIContentId": 4521,
    "contentType": "Image",
    "textContent": "🚀 Launch day is here!",
    "mediaUrl": "https://storage.aisha.ai/generated/img_4521.png"
  }
}
```

**Sample (non-content turn):**
```json
{
  "userId": 42,
  "conversationId": 567,
  "finalMessage": "Your top-performing posts this week were all video content. Images averaged 2.3x less engagement.",
  "summary": {
    "stepsCompleted": 2,
    "toolsUsed": ["query_analytics", "get_brand_context"]
  },
  "contentData": null
}
```

---

## 12. AgentError

Fired when the agent encounters an unrecoverable error. Synthesis may still run with partial results. Sent to the **user** (by userId).

**DTO:** `AgentErrorDto`

```
{
  userId:          number       // Target user ID
  conversationId:  number       // Conversation ID
  message:         string       // User-facing error message
}
```

**Sample:**
```json
{
  "userId": 42,
  "conversationId": 567,
  "message": "Something went wrong processing your request. Please try again."
}
```

---

## 13. AgentStreamToken

Token-by-token streaming during synthesis phase. FE appends each token to the current message bubble in real-time. Sent to the **user** (by userId).

**DTO:** `AgentStreamTokenDto`

```
{
  userId:          number       // Target user ID
  conversationId:  number       // Conversation ID
  token:           string       // Text chunk to append
  isComplete:      boolean      // true on the final chunk — FE should finalize the message
}
```

**Sample (mid-stream):**
```json
{
  "userId": 42,
  "conversationId": 567,
  "token": "Based on your analytics, ",
  "isComplete": false
}
```

**Sample (final chunk):**
```json
{
  "userId": 42,
  "conversationId": 567,
  "token": "I recommend posting video content on Tuesdays and Thursdays.",
  "isComplete": true
}
```

---

## 14. OnGenerationProgress

Granular progress updates during content generation (percentage, current step). Sent to the **conversation group**.

**DTO:** `GenerationProgressEventDto`

```
{
  conversationId:          number          // Conversation ID
  messageId:               number          // Originating message ID
  type:                    string          // Content type: "Post" | "Image" | "Reel"
  generationId:            number          // Generation entity ID
  status:                  string          // "Queued" | "Processing" | "Rendering" | "Finalizing"
  progressPercentage:      number | null   // 0-100 (null if indeterminate)
  currentStep:             string | null   // Human-readable step: "Generating image...", "Applying brand colors..."
  estimatedTimeRemaining:  string | null   // e.g. "~15 seconds"
}
```

**Sample:**
```json
{
  "conversationId": 567,
  "messageId": 1234,
  "type": "Image",
  "generationId": 890,
  "status": "Processing",
  "progressPercentage": 65,
  "currentStep": "Applying brand colors and style...",
  "estimatedTimeRemaining": "~8 seconds"
}
```

---

## Bonus: Additional Hub Events (not in original 14)

These events also exist on `IBentoSignalRHub` and are worth knowing about:

### MessageReceived

Immediate acknowledgment that the server received and queued the user's message. Sent to the **caller**.

**DTO:** `MessageReceivedEventDto`

```
{
  conversationId:  number    // Conversation ID
  status:          string    // "processing"
}
```

**Sample:**
```json
{
  "conversationId": 567,
  "status": "processing"
}
```

### UserTyping

Broadcasts that a user is typing to other members of the conversation. Sent to **others in group**.

**DTO:** `UserTypingDto`

```
{
  userId:          number    // The typing user's ID
  conversationId:  number    // Conversation ID
  isTyping:        boolean   // true = started, false = stopped
}
```

**Sample:**
```json
{
  "userId": 42,
  "conversationId": 567,
  "isTyping": true
}
```

### ConversationHistory

Returns message history for a conversation. Sent to the **caller**.

**DTO:** `ConversationHistoryEventDto`

```
{
  conversationId:  number               // Conversation ID
  messages:        MustardMessageDto[]   // Array of messages
}
```

**Nested: `MustardMessageDto`**
```
{
  mustardMessageId:         number          // Message ID
  conversationId:           number          // Conversation ID
  userId:                   number          // Author user ID
  role:                     string          // "user" | "assistant"
  message:                  string          // Message text
  extractedIntent:          string | null   // Detected intent
  extractedParametersJson:  string | null   // Intent parameters as JSON string
  actionTriggered:          string | null   // Tool/action name
  linkedGenerationId:       number | null   // Associated generation ID
  linkedGenerationType:     string | null   // "Post" | "Image" | "Reel"
  generationStatus:         string | null   // "Pending" | "Completed" | "Failed"
  generationError:          string | null   // Error if generation failed
  generationCompletedAt:    string | null   // ISO 8601 datetime
  createdAt:                string          // ISO 8601 datetime
}
```

**Sample:**
```json
{
  "conversationId": 567,
  "messages": [
    {
      "mustardMessageId": 1233,
      "conversationId": 567,
      "userId": 42,
      "role": "user",
      "message": "Create a post about our product launch",
      "extractedIntent": "generate_text_content",
      "extractedParametersJson": "{\"topic\":\"product launch\"}",
      "actionTriggered": null,
      "linkedGenerationId": null,
      "linkedGenerationType": null,
      "generationStatus": null,
      "generationError": null,
      "generationCompletedAt": null,
      "createdAt": "2026-03-17T10:29:00Z"
    },
    {
      "mustardMessageId": 1234,
      "conversationId": 567,
      "userId": 42,
      "role": "assistant",
      "message": "Here's a social media post about your product launch!",
      "extractedIntent": null,
      "extractedParametersJson": null,
      "actionTriggered": "generate_text_content",
      "linkedGenerationId": 890,
      "linkedGenerationType": "Post",
      "generationStatus": "Completed",
      "generationError": null,
      "generationCompletedAt": "2026-03-17T10:30:00Z",
      "createdAt": "2026-03-17T10:30:00Z"
    }
  ]
}
```

### Pong

Response to a `Ping` health check. Sent to the **caller**.

**DTO:** `PongEventDto`

```
{
  timestamp:  string    // ISO 8601 datetime (UTC)
}
```

**Sample:**
```json
{
  "timestamp": "2026-03-17T10:30:00Z"
}
```

---

## Delivery Targets Summary

| Target | Description |
|--------|-------------|
| **Caller** | Only the connection that triggered the action |
| **User** (by userId) | All connections for a specific authenticated user |
| **Group** | All connections in a conversation group (`conversation_{id}`) |
| **Others in Group** | All group members except the caller |

| Event | Target |
|-------|--------|
| `OnMessageReceived` | Group |
| `OnContentReady` | Group |
| `OnGenerationFailed` | Group |
| `OnGenerationCancelled` | Group |
| `TypingIndicator` | Caller / User |
| `ProgressUpdate` | User |
| `Error` | Caller |
| `JoinedConversation` | Caller |
| `LeftConversation` | Caller |
| `AgentProgress` | User |
| `AgentComplete` | User |
| `AgentError` | User |
| `AgentStreamToken` | User |
| `OnGenerationProgress` | Group |
| `MessageReceived` | Caller |
| `UserTyping` | Others in Group |
| `ConversationHistory` | Caller |
| `Pong` | Caller |
