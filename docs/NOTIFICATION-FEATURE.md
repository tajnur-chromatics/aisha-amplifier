# Notification System - Feature Documentation

> **Purpose**: Complete reference for the notification system - what triggers each notification, where it redirects, what data it contains, and how it behaves.

---

## Overview

The notification system alerts users about important events in their social media management workflow. Notifications are created by the backend when specific activities occur, and the frontend polls for new notifications every 30 seconds.

---

## Backend ActivityType Enum

All notifications are driven by the ActivityType enum from the backend:

| Value | Enum Name | Description |
|-------|-----------|-------------|
| 1 | PostCreated | A post has been created (manually or by AI) |
| 2 | PostScheduled | A post has been scheduled for future publishing |
| 3 | PostGuardrailBlocked | A post was blocked by content guardrails |
| 4 | PostApprovalPending | A post is waiting for approval |
| 5 | PostPublished | A post was successfully published |
| 6 | PostPublishFailed | A post failed to publish |
| 7 | CommentBurst | A post received a burst of comments |
| 8 | CommentMarkedCritical | A comment was flagged as critical |
| 9 | ReplyScheduled | An auto-reply was scheduled |
| 10 | AutoReplyBurst | Multiple auto-replies were triggered |
| 11 | EngagementDropDetected | Engagement dropped significantly |
| 12 | ConnectionIssue | A social account connection has issues |
| 13 | ReplyPublished | An auto-reply was published |
| 14 | PeakWindowDetected | A peak engagement window was detected |
| 15 | BrandCreated | A new brand was created |

---

## Backend EntityType Enum

| Value | Enum Name | Description |
|-------|-----------|-------------|
| 1 | Brand | Brand entity |
| 2 | Page | Social media page |
| 3 | Post | Post/content entity |
| 4 | Comment | Comment entity |
| 5 | Reply | Reply entity |

---

## Backend ActivitySeverity Enum

| Value | Enum Name | Description | UI Color |
|-------|-----------|-------------|----------|
| 1 | Information | Informational notification | Blue |
| 2 | Warning | Needs attention soon | Yellow/Orange |
| 3 | Critical | Needs immediate action | Red |

---

## Notification Types - Complete Decision Table

### 1. PostCreated (ActivityType: 1)

**When triggered**: User creates a post manually or AI generates content

**Redirect decision**:
- If BentoAIContentId exists: Navigate to `/brands/{BrandId}/aisha-ai/generated-content` with label "View Content"
- If BentoSchedulerId exists: Navigate to `/brands/{BrandId}/content-studio?details={BentoSchedulerId}` with label "View Content"
- If neither exists: No redirect

**What to expect in metadata**:
- ActivityType: 1
- BrandId: number
- Either BentoAIContentId or BentoSchedulerId (or both)

**What to show**: Title + description confirming the post was created

---

### 2. PostScheduled (ActivityType: 2)

**When triggered**: User schedules a post for future publishing

**Redirect decision**:
- If BentoSchedulerId and BrandId exist: Navigate to `/brands/{BrandId}/content-studio?details={BentoSchedulerId}` with label "View Post"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 2
- BrandId: number
- BentoSchedulerId: number
- ScheduledPublishTime: string (ISO timestamp)
- Platform: string (Facebook, Instagram, TikTok)

**What to show**: Title + description with scheduled time and platform

---

### 3. PostGuardrailBlocked (ActivityType: 3)

**When triggered**: Content guardrails blocked a post from being published (inappropriate content, policy violation)

**Redirect decision**:
- If BentoSchedulerId and BrandId exist: Navigate to `/brands/{BrandId}/content-studio?details={BentoSchedulerId}` with label "Review Post"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 3
- BrandId: number
- BentoSchedulerId: number
- Reason: string (explanation of why it was blocked)
- ErrorCode: string (optional)

**What to show**: 
- Title indicating the post was blocked
- Description with what happened
- **Reason** field displayed prominently showing why it was blocked
- Error code if available

---

### 4. PostApprovalPending (ActivityType: 4)

**When triggered**: A post requires approval before publishing (team workflow)

**Redirect decision**:
- If BentoSchedulerId and BrandId exist: Navigate to `/brands/{BrandId}/content-studio?details={BentoSchedulerId}` with label "Review Post"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 4
- BrandId: number
- BentoSchedulerId: number

**What to show**: Title + description indicating the post needs review/approval

---

### 5. PostPublished (ActivityType: 5)

**When triggered**: A scheduled post was successfully published to social media

**Redirect decision**:
- If BentoSchedulerId and BrandId exist: Navigate to `/brands/{BrandId}/content-studio?details={BentoSchedulerId}` with label "View Post"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 5
- BrandId: number
- BentoSchedulerId: number
- Platform: string
- PublishedAt: string (ISO timestamp)

**What to show**: Title + description confirming successful publication with platform name

---

### 6. PostPublishFailed (ActivityType: 6)

**When triggered**: A scheduled post failed to publish (API error, expired token, network issue)

**Redirect decision**:
- If BentoSchedulerId and BrandId exist: Navigate to `/brands/{BrandId}/content-studio?details={BentoSchedulerId}` with label "View Failed Post"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 6
- BrandId: number
- BentoSchedulerId: number
- ErrorCode: string (e.g., "PHOTO_UPLOAD_ERROR")
- ErrorMessage: string (JSON string with error details)
- Platform: string

**What to show**:
- Title indicating failure
- Description with what failed
- **Extracted error reason** from ErrorMessage JSON (parse the JSON to get the human-readable message)
- Error code if available
- Platform that failed

**Error message extraction**: The ErrorMessage field contains JSON like `{"error":{"message":"Error validating access token..."}}`. Extract the message from `error.message` or just `message` field.

---

### 7. CommentBurst (ActivityType: 7)

**When triggered**: A post receives a sudden burst of comments

**Redirect decision**:
- If CommentId (or BentoCommentId) and BrandId exist: Navigate to `/brands/{BrandId}/engagement-center?details={CommentId}` with label "View Comment"
- If only BrandId exists: Navigate to `/brands/{BrandId}/engagement-center` with label "View Engagement"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 7
- BrandId: number
- BentoCommentId or CommentId: number (backend sends either field)
- PostId: number (optional)

**What to show**: Title + description about comment activity spike

---

### 8. CommentMarkedCritical (ActivityType: 8)

**When triggered**: A comment was flagged as critical (negative sentiment, complaint, issue)

**Redirect decision**:
- If CommentId (or BentoCommentId) and BrandId exist: Navigate to `/brands/{BrandId}/engagement-center?details={CommentId}` with label "View Comment"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 8
- BrandId: number
- BentoCommentId or CommentId: number
- PostId: number (optional)

**What to show**: Title + description indicating a critical comment needs attention

---

### 9. ReplyScheduled (ActivityType: 9)

**When triggered**: An auto-reply was scheduled to respond to a comment

**Redirect decision**:
- If CommentId (or BentoCommentId) and BrandId exist: Navigate to `/brands/{BrandId}/engagement-center?details={CommentId}` with label "View Comment"
- If only BrandId exists: Navigate to `/brands/{BrandId}/engagement-center` with label "View Engagement"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 9
- BrandId: number
- BentoCommentId or CommentId: number

**What to show**: Title + description about the scheduled auto-reply

---

### 10. AutoReplyBurst (ActivityType: 10)

**When triggered**: Multiple auto-replies were triggered in a short period

**Redirect decision**:
- If CommentId (or BentoCommentId) and BrandId exist: Navigate to `/brands/{BrandId}/engagement-center?details={CommentId}` with label "View Comment"
- If only BrandId exists: Navigate to `/brands/{BrandId}/engagement-center` with label "View Engagement"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 10
- BrandId: number
- BentoCommentId or CommentId: number
- Count: number (how many replies)

**What to show**: Title + description about multiple auto-replies being triggered

---

### 11. EngagementDropDetected (ActivityType: 11)

**When triggered**: Post/page engagement dropped significantly compared to historical average

**Redirect decision**:
- If BrandId exists: Navigate to `/brands/{BrandId}/content-hub/feed` with label "View Analytics"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 11
- BrandId: number
- DropPercentage: number (e.g., 45 for 45% drop)
- PreviousEngagement: number
- CurrentEngagement: number
- ComparisonDays: number (time period compared)

**What to show**: 
- Title indicating engagement drop
- Description with drop percentage and comparison details
- Previous vs current engagement numbers

---

### 12. ConnectionIssue (ActivityType: 12)

**When triggered**: A social media account connection has issues (expired token, revoked access)

**Redirect decision**:
- Always navigate to `/settings` with label "Go to Settings"

**What to expect in metadata**:
- ActivityType: 12
- PageTokenId: number
- PageName: string (name of the affected page)
- Platform: string

**What to show**: Title + description about the connection issue with page name and platform

---

### 13. ReplyPublished (ActivityType: 13)

**When triggered**: An auto-reply was successfully published to a comment

**Redirect decision**:
- If CommentId (or BentoCommentId) and BrandId exist: Navigate to `/brands/{BrandId}/engagement-center?details={CommentId}` with label "View Comment"
- If only BrandId exists: Navigate to `/brands/{BrandId}/engagement-center` with label "View Engagement"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 13
- BrandId: number
- BentoCommentId or CommentId: number

**What to show**: Title + description confirming the reply was published

---

### 14. PeakWindowDetected (ActivityType: 14)

**When triggered**: System detected a peak engagement window (best time to post)

**Redirect decision**:
- If BrandId exists: Navigate to `/brands/{BrandId}/calendar` with label "View Calendar"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 14
- BrandId: number
- PeakHourUtc: number (hour in UTC)
- PeakStart: string (ISO timestamp)
- PeakEnd: string (ISO timestamp)
- DayOfWeek: number (0-6)

**What to show**: 
- Title about peak window detected
- Description with the time window and day
- Converted peak time to user's local timezone

---

### 15. BrandCreated (ActivityType: 15)

**When triggered**: User successfully created a new brand

**Redirect decision**:
- If BrandId exists: Navigate to `/brands/{BrandId}/overview` with label "View Brand"
- Otherwise: No redirect

**What to expect in metadata**:
- ActivityType: 15
- BrandId: number
- BrandName: string

**What to show**: Title + description confirming brand creation with brand name

---

## Metadata Fields Reference

All possible fields in the notification metadata JSON:

| Field | Type | Used By | Description |
|-------|------|---------|-------------|
| ActivityType | number | All notifications | The ActivityType enum value (1-15) |
| EntityType | number | All notifications | The EntityType enum value (1-5) |
| BrandId | number | All notifications | The brand this notification belongs to |
| BentoSchedulerId | number | Post-related notifications | The scheduled post ID |
| BentoAIContentId | number | AI content notifications | The AI-generated content ID |
| BentoCommentId | number | Comment-related notifications | The comment ID |
| CommentId | number | Comment-related notifications | Alternative comment ID field (backend inconsistency) |
| PostId | number | Comment notifications | The post the comment belongs to |
| Platform | string | Post/Connection notifications | Social platform name |
| UserPageTokenId | number | Connection notifications | The page token ID |
| PageTokenId | number | ConnectionIssue notifications | The affected page token |
| PageName | string | ConnectionIssue notifications | Name of the affected page |
| ScheduledPublishTime | string | PostScheduled notifications | When the post will publish (ISO) |
| ErrorCode | string | Error notifications | Error code identifier |
| ErrorMessage | string | Error notifications | JSON string with error details |
| Reason | string | PostGuardrailBlocked | Why the post was blocked |
| PeakHourUtc | number | PeakWindowDetected | Peak hour in UTC |
| PeakStart | string | PeakWindowDetected | Peak window start (ISO) |
| PeakEnd | string | PeakWindowDetected | Peak window end (ISO) |
| DayOfWeek | number | PeakWindowDetected | Day of week (0-6) |
| DropPercentage | number | EngagementDropDetected | Percentage drop |
| PreviousEngagement | number | EngagementDropDetected | Previous engagement count |
| CurrentEngagement | number | EngagementDropDetected | Current engagement count |
| ComparisonDays | number | EngagementDropDetected | Days compared |

---

## Description Formatting Rules

For error notifications (especially PostPublishFailed and PostGuardrailBlocked), the description field may contain raw JSON error messages. These must be parsed and formatted:

### Rule 1: GuardrailBlocked with Reason field
- Split the description at " Reason: " 
- Show the part before "Reason:" as the summary
- Show the metadata Reason field as the explanation

### Rule 2: Error notifications with ErrorMessage
- Look for " Error: {" in the description
- Extract everything before " Error: {" as the summary
- Parse the JSON after " Error: " to get the human-readable message
- Extract from `error.message` or just `message` field

### Rule 3: Normal notifications
- Show the description as-is with no parsing

### Display format:
```
[Summary]
[Reason - if exists, shown in red/orange]
[Error Code - if exists, shown in small text]
```

---

## User Interactions

### View Notifications
- Click bell icon in header
- Panel opens showing all notifications (unread first, then read)
- Shows unread count badge on bell icon

### Mark as Read
- Click on a notification: marks as read AND navigates to the redirect URL
- "Mark as read" button: marks as read without navigating
- "Mark all as read": marks all unread notifications as read

### Delete Notifications
- Delete button on individual notification: removes it permanently
- Bulk delete: select multiple notifications and delete
- "Delete all read": removes all read notifications
- Deleted notifications cannot be recovered

### Browser Push Notifications
- First visit: browser asks for permission
- If granted: shows desktop notifications even when browser is minimized
- If denied: notifications only appear inside the app
- User can change permission in browser settings anytime

---

## Notification States

### Unread
- Blue background
- Included in unread count badge
- Shown at top of notification list
- Marked as read when clicked

### Read
- White/default background
- Not in unread count
- Sorted by date (newest first)

---

## Data Model

Each notification contains:

| Field | Type | Description |
|-------|------|-------------|
| notificationId | number | Unique identifier |
| title | string | Short title (e.g., "Post Published") |
| description | string | Detailed message (may need parsing for errors) |
| userId | number | Owner user ID |
| isRead | boolean | Read status |
| notificationType | string | Type category (success, error, warning, info, critical) |
| metaData | string | JSON string with context data (parse to object) |
| link | string or null | External URL (optional, rarely used) |
| createdAt | string | ISO 8601 timestamp (UTC) |

---

## Delivery Mechanism

### Current: Polling
- App checks for new notifications every 30 seconds
- Only when user is logged in and app is open
- Missed notifications are fetched when user comes back online

### Future: SignalR Real-Time Push
- Notifications will be pushed instantly
- Reduces server load
- Planned but not yet implemented

---

## Edge Cases

### Offline Behavior
- Notifications queue on server while user is offline
- All missed notifications are fetched when user returns
- No notifications are lost

### Multiple Devices
- Read status and deletions sync across all devices
- Mark as read on one device = marked on all devices

### High Volume
- All notifications are stored regardless of volume
- Sh newest first in the UI
- Users can bulk manage to clean up

### Empty State
- Friendly message shown when no notifications exist
- Indicates everything is up to date

### Backend Inconsistency
- Comment ID field: Backend sometimes sends `BentoCommentId`, sometimes `CommentId`
- Solution: Check `BentoCommentId` first, fallback to `CommentId`

---

## API Endpoints

### Fetch Notifications
- **Endpoint**: GET `/api/Notification`
- **Query params**: isRead (optional), pageNumber (default 1), pageSize (default 20)
- **Returns**: Paginated list of notifications with metadata

### Mark as Read
- **Endpoint**: PUT `/api/Notification/{id}/read`
- **Returns**: Success confirmation

### Mark All as Read
- **Endpoint**: PUT `/api/Notification/mark-all-read`
- **Returns**: Success confirmation

### Delete Notification
- **Endpoint**: DELETE `/api/Notification/{id}`
- **Returns**: Success confirmation

### Delete All Read
- **Endpoint**: DELETE `/api/Notification/delete-all-read`
- **Returns**: Success confirmation

---

## Summary

The notification system provides real-time alerts for 15 different activity types across content publishing, engagement, system events, and brand management. Each notification type has specific redirect logic, metadata fields, and display requirements. Error notifications require special parsing to extract human-readable messages from JSON error blobs. The system uses polling (30-second intervals) with browser push notification support, and all state syncs across devices.
