# Aisha Content Manager — Domain Enums

`Mustard.Domain.Enums.BentoContentManager`

---

## Activity & System

### ActivityCategory

| Name      | Value |
| --------- | ----- |
| Content   | 1     |
| Analytics | 2     |
| System    | 3     |

### ActivityType

| Name                   | Value | Category  |
| ---------------------- | ----- | --------- |
| PostCreated            | 1     | Content   |
| PostScheduled          | 2     | Content   |
| PostGuardrailBlocked   | 3     | Content   |
| PostApprovalPending    | 4     | Content   |
| PostPublished          | 5     | Content   |
| PostPublishFailed      | 6     | Content   |
| CommentBurst           | 7     | Content   |
| CommentMarkedCritical  | 8     | Content   |
| ReplyScheduled         | 9     | Content   |
| AutoReplyBurst         | 10    | Content   |
| EngagementDropDetected | 11    | Analytics |
| ConnectionIssue        | 12    | System    |
| ReplyPublished         | 13    | Content   |
| PeakWindowDetected     | 14    | Analytics |
| BrandCreated           | 15    | Content   |

### ActivitySeverity

| Name        | Value |
| ----------- | ----- |
| Information | 1     |
| Warning     | 2     |
| Critical    | 3     |

### ActivityStatus

| Name       | Value |
| ---------- | ----- |
| Ongoing    | 1     |
| Completed  | 2     |
| NeedAction | 3     |

---

## Content & Posts

### BentoContentTypeEnum

| Name  | Value |
| ----- | ----- |
| Text  | 0     |
| Image | 1     |
| Video | 2     |

### PostType

| Name     | Value |
| -------- | ----- |
| Text     | 0     |
| Image    | 1     |
| Video    | 2     |
| Story    | 3     |
| Reel     | 4     |
| Meme     | 5     |
| Carousel | 6     |

### TypeOfPostEnum

| Name  | Value |
| ----- | ----- |
| Post  | 0     |
| Image | 1     |
| Reel  | 2     |

### PostLifecycleStatus

| Name      | Value |
| --------- | ----- |
| Draft     | 0     |
| Scheduled | 1     |
| Published | 2     |
| Failed    | 3     |
| Rejected  | 4     |

### ReferenceImagePreference

| Name   | Value |
| ------ | ----- |
| First  | 0     |
| Random | 1     |
| All    | 2     |

---

## Scheduling & Publishing

### BentoSchedulerStatusEnum

| Name        | Value |
| ----------- | ----- |
| Unscheduled | 0     |
| Draft       | 1     |
| Scheduled   | 2     |
| Published   | 3     |
| Blocked     | 4     |
| Failed      | 5     |

### ScheduledByEnum

| Name   | Value |
| ------ | ----- |
| System | 1     |
| User   | 2     |
| Admin  | 3     |

### PostGenerationTriggeredFromEnum

| Name            | Value |
| --------------- | ----- |
| User            | 1     |
| Auto            | 2     |
| ManuallyCreated | 3     |

### PostingPlanType

| Name    | Value |
| ------- | ----- |
| Daily   | 1     |
| Weekly  | 2     |
| Monthly | 3     |
| Yearly  | 4     |
| Overall | 5     |

---

## AI & Generation

### GenerationStatus

| Name       | Value |
| ---------- | ----- |
| New        | 1     |
| Processing | 2     |
| Generated  | 3     |
| Failed     | 4     |

### ChatContentGenerationStatusEnum

| Name       | Value |
| ---------- | ----- |
| Pending    | 0     |
| Processing | 1     |
| Completed  | 2     |
| Cancelled  | 3     |
| Failed     | 4     |

### AdvanceContentCreationRequestStatusEnum

| Name            | Value |
| --------------- | ----- |
| RequestCreated  | 1     |
| RequestSent     | 2     |
| ContentReceived | 3     |
| Failed          | 4     |

### ProgressStage

| Name              | Value | Display Value      |
| ----------------- | ----- | ------------------ |
| LoadingContext    | 1     | Loading Context    |
| AnalyzingIntent   | 2     | Analyzing Intent   |
| RetrievingData    | 3     | Retrieving Data    |
| PreparingResponse | 4     | Preparing Response |

### AutonomyType

| Name       | Value |
| ---------- | ----- |
| Co-Pilot   | 1     |
| Auto-Pilot | 2     |

---

## Comments & Replies

### BentoCommentAuditEventEnum

| Name           | Value |
| -------------- | ----- |
| Deleted        | 1     |
| Edited         | 2     |
| Updated        | 3     |
| ReplyGenerated | 4     |
| Published      | 5     |
| Created        | 6     |
| Ignored        | 7     |
| MarkRead       | 8     |
| MarkReviewed   | 9     |
| Failed         | 10    |

### ReplyStatusEnum

| Name               | Value | Category        |
| ------------------ | ----- | --------------- |
| CommentReceived    | 0     | Agent pipeline  |
| Processing         | 1     | Agent pipeline  |
| Analyzing          | 2     | Agent pipeline  |
| Reasoned           | 3     | Agent pipeline  |
| StrategyDecided    | 4     | Agent pipeline  |
| ReplyGenerating    | 10    | Reply lifecycle |
| AiReplyGenerated   | 11    | Reply lifecycle |
| Scheduled          | 12    | Reply lifecycle |
| ReplyPublished     | 13    | Terminal state  |
| ReplyPublishFailed | 14    | Terminal state  |
| ReplyDeleted       | 15    | Terminal state  |
| ReplyEdited        | 20    | User override   |
| ReplyNotGenerated  | 21    | User override   |
| Escalated          | 30    | Agent decision  |
| Ignored            | 31    | Agent decision  |
| Deferred           | 32    | Agent decision  |
| AgentFailed        | 99    | Error           |

### ReplyAuthorType

| Name | Value |
| ---- | ----- |
| User | 1     |
| AI   | 2     |

---

## Sentiment & Moderation

### EmotionType

| Name     | Value |
| -------- | ----- |
| Unknown  | 0     |
| Happy    | 1     |
| Sadness  | 2     |
| Angry    | 3     |
| Excited  | 4     |
| Calm     | 5     |
| Anxious  | 6     |
| Neutral  | 7     |
| Fear     | 8     |
| Surprise | 9     |

### EmotionSource

| Name     | Value |
| -------- | ----- |
| Manual   | 0     |
| Post     | 1     |
| Comment  | 2     |
| DM       | 3     |
| External | 4     |

### ToneType

| Name         | Value |
| ------------ | ----- |
| Unknown      | 0     |
| Motivational | 1     |
| Supportive   | 2     |
| Playful      | 3     |
| Sarcastic    | 4     |
| Formal       | 5     |
| Casual       | 6     |
| Hype         | 7     |
| Serious      | 8     |

### ModerationStatus

| Name     | Value |
| -------- | ----- |
| Pending  | 0     |
| Approved | 1     |
| Flagged  | 2     |
| Rejected | 3     |

---

## Reactions & Engagement

### ReactionType

| Name  | Value |
| ----- | ----- |
| LIKE  | 1     |
| LOVE  | 2     |
| HAHA  | 3     |
| WOW   | 4     |
| SAD   | 5     |
| ANGRY | 6     |
| CARE  | 7     |

---

## Platform & Integration

### PlatformType

| Name      | Value |
| --------- | ----- |
| Facebook  | 0     |
| Instagram | 1     |
| Tiktok    | 2     |

### PaymentGatewayTypeEnum

| Name   | Value |
| ------ | ----- |
| Stripe | 0     |

### HistoryType

| Name       | Value |
| ---------- | ----- |
| ThreeHours | 1     |
| OneDay     | 2     |
| OneWeek    | 3     |

---

## Entity & Reference

### EntityType

| Name    | Value |
| ------- | ----- |
| Brand   | 1     |
| Page    | 2     |
| Post    | 3     |
| Comment | 4     |
| Reply   | 5     |

---

## Users & Permissions

### UserActionType

| Name  | Value |
| ----- | ----- |
| Ban   | 1     |
| Unban | 2     |

### DataCollectionStatusEnum

| Name      | Value |
| --------- | ----- |
| Started   | 1     |
| Completed | 2     |
| Failed    | 3     |
| Skipped   | 4     |

### ProcessCategoryEnum

| Name                     | Value |
| ------------------------ | ----- |
| PagePreference           | 1     |
| UserAiPersona            | 2     |
| WeeklyPlan               | 3     |
| BrandPlan                | 4     |
| MediaDescription         | 5     |
| Analysis                 | 6     |
| AssetProcessing          | 7     |
| AdvanceContentGeneration | 8     |
| ContentTopUp             | 9     |
| PostProcess              | 10    |

### AdminActionTypeEnum

| Name           | Value |
| -------------- | ----- |
| NoAction       | 1     |
| ManualSync     | 2     |
| ForceReprocess | 3     |
| RetryFailed    | 4     |
| BulkProcess    | 5     |

### InvitationStatus

| Name      | Value |
| --------- | ----- |
| Pending   | 0     |
| Accepted  | 1     |
| Expired   | 2     |
| Cancelled | 3     |

---

## Support & Tickets

### SupportNotificationStatus

| Name       | Value |
| ---------- | ----- |
| New        | 1     |
| InProgress | 2     |
| Closed     | 3     |

### TicketCategory

| Name                   | Value |
| ---------------------- | ----- |
| Bug                    | 1     |
| FeatureRequest         | 2     |
| ProjectProcessingIssue | 3     |
| BillingIssue           | 4     |
| GeneralInquiry         | 5     |

### TicketEntities

| Name    | Value |
| ------- | ----- |
| Project | 1     |

### TicketPriority

| Name   | Value |
| ------ | ----- |
| Low    | 1     |
| Medium | 2     |
| High   | 3     |

### TicketStatus

| Name       | Value |
| ---------- | ----- |
| Open       | 1     |
| InProgress | 2     |
| Resolved   | 3     |
| Closed     | 4     |
| Reopened   | 5     |

### CommentReplyPreferenceEnum

| Name              | Value |
| ----------------- | ----- |
| ReplyToAll        | 0     |
| ReplyToMeaningful | 1     |
| CriticalOnly      | 2     |

### AgentStrategy

| Name      | Value | Description                                |
| --------- | ----- | ------------------------------------------ |
| None      | 0     | Not yet decided                            |
| AutoReply | 1     | Generate and schedule/queue a reply        |
| Escalate  | 2     | Flag for human - too risky for auto-reply  |
| Ignore    | 3     | Don't reply - spam, troll, irrelevant      |
| Defer     | 4     | Wait, re-evaluate later with fresh context |

---

## Brand Assets

### AssetStatus

| Name       | Value | Description                                    |
| ---------- | ----- | ---------------------------------------------- |
| Uploaded   | 0     | Initial state after file URL is saved          |
| Processing | 1     | AI is analyzing the asset (tags + description) |
| Ready      | 2     | Analysis complete                              |
| Failed     | 3     | Analysis failed                                |

### AssetType

| Name    | Value |
| ------- | ----- |
| General | 0     |
| Product | 1     |
| Clip    | 2     |
| Avatar  | 3     |
| Audio   | 4     |

### MediaType

| Name  | Value |
| ----- | ----- |
| Image | 0     |
| Video | 1     |
| Audio | 2     |

### CreatedBySource

| Name                    | Value |
| ----------------------- | ----- |
| UserUpload              | 0     |
| FacebookDataCollection  | 1     |
| InstagramDataCollection | 2     |
| SystemGenerated         | 3     |

---

## Knowledge Bank

### KnowledgeSourceType

| Name | Value |
| ---- | ----- |
| Url  | 0     |
| Pdf  | 1     |
| Text | 2     |
| Doc  | 3     |

### KnowledgeCategory

| Name               | Value |
| ------------------ | ----- |
| BrandGuideline     | 0     |
| ProductDescription | 1     |
| InternalNote       | 2     |
| CompetitorInfo     | 3     |
| TargetAudience     | 4     |
| General            | 5     |

### KnowledgeItemStatus

| Name       | Value |
| ---------- | ----- |
| Pending    | 0     |
| Processing | 1     |
| Ready      | 2     |
| Failed     | 3     |
