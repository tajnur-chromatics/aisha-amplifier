# API Endpoints Grouped by Response Similarity

This document groups all API endpoints by their response type structure. Useful for consolidating types, creating generic handlers, and identifying duplication opportunities.

**Base URL**: `https://bento-api.chromatics.ai/api` (or `NEXT_PUBLIC_API_URL` env var)

---

## Group 1: Void Responses (204 No Content)

**~60+ endpoints** - All PUT updates and DELETE operations return `Promise<void>`.

### CRUD Update/Delete
| Endpoint | Service |
|----------|---------|
| `PUT /Brand` | `brand.service.ts` |
| `DELETE /Brand/{id}` | `brand.service.ts` |
| `PUT /Brand/active-status` | `brand.service.ts` |
| `POST /userdatacollection/collect-brand-data` | `brand.service.ts` |
| `PUT /BentoScheduler` | `aisha-scheduler.service.ts` |
| `DELETE /BentoScheduler/{id}` | `aisha-scheduler.service.ts` |
| `POST /BentoScheduler/update-status` | `aisha-scheduler.service.ts` |
| `PUT /BentoAIContent` | `aisha-scheduler.service.ts` |
| `DELETE /BentoAIContent/{id}` | `aisha-ai-content.service.ts` |
| `PUT /KnowledgeBank` | `knowledge-bank.service.ts` |
| `DELETE /KnowledgeBank/{id}` | `knowledge-bank.service.ts` |
| `PUT /BrandAsset` | `brand-asset.service.ts` |
| `DELETE /BrandAsset/{id}` | `brand-asset.service.ts` |
| `PUT /BrandAsset/tags` | `brand-asset.service.ts` |
| `PUT /AssetCollection` | `asset-collection.service.ts` |
| `DELETE /AssetCollection/{id}` | `asset-collection.service.ts` |
| `DELETE /ScheduleCustomPost/{id}` | `scheduling.service.ts` |
| `PUT /account/update-profile` | `profile.service.ts` |
| `PUT /PagePreference` | `page-preference.service.ts` |
| `DELETE /PagePreference/{id}` | `page-preference.service.ts` |
| `POST /PostingTime/upsert` | `posting-time.service.ts` |
| `PUT /CustomPostGenerator` | `custom-post-generator.service.ts` |
| `DELETE /CustomPostGenerator/{id}` | `custom-post-generator.service.ts` |
| `PUT /CustomImageGenerator` | `custom-image-generator.service.ts` |
| `DELETE /CustomImageGenerator/{id}` | `custom-image-generator.service.ts` |
| `PUT /CustomReelGenerator` | `custom-reel-generator.service.ts` |
| `DELETE /CustomReelGenerator/{id}` | `custom-reel-generator.service.ts` |
| `DELETE /UserDataCollection/InstagramMedia/{id}` | `collected-posts.service.ts` |
| `DELETE /UserDataCollection/FacebookPost/{id}` | `collected-posts.service.ts` |
| `DELETE /UserDataCollection/TikTokPost/{id}` | `collected-posts.service.ts` |
| `PUT /AudienceDefinition` | `audience-definition.service.ts` |
| `PUT /CustomizationPreference` | `customization-preference.service.ts` |
| `DELETE /CustomizationPreference/{id}` | `customization-preference.service.ts` |
| `PUT /CustomPrompts` | `custom-prompts.service.ts` |
| `PUT /GuardrailsAndSafety` | `guardrails-safety.service.ts` |
| `PUT /TargetAudience` | `target-audience.service.ts` |
| `DELETE /TargetAudience/{id}` | `target-audience.service.ts` |

### Toggle/Status
| Endpoint | Service |
|----------|---------|
| `PUT /SocialMedia/ToggleAutoGeneratePost` | `social-media-toggle.service.ts` |
| `PUT /SocialMedia/ToggleAutoPublishForCommentUserPage` | `social-media-toggle.service.ts` |
| `PUT /SocialMedia/ToggleConnectedPage` | `social-media-toggle.service.ts` |
| `PUT /SocialMedia/ToggleConnectedSocial` | `social-media-toggle.service.ts` |
| `PUT /account/toggle-two-factor-authentication` | `profile.service.ts` |
| `POST /Account/ban-unban-user` | `account.service.ts` |

### Social Disconnect
| Endpoint | Service |
|----------|---------|
| `POST /InstagramDirect/instagram/connect` | `instagram-accounts.service.ts` |
| `POST /InstagramDirect/instagram/disconnect` | `instagram-accounts.service.ts` |
| `POST /tiktok/disconnect` | `tiktok-accounts.service.ts` |
| `DELETE /tiktok/disconnect` | `tiktok-accounts.service.ts` |
| `POST /tiktok/brand-disconnect` | `tiktok-accounts.service.ts` |

### Engagement Actions
| Endpoint | Service |
|----------|---------|
| `PUT /BentoComment/{id}/read` | `aisha-comment.service.ts` |
| `PUT /BentoComment/{id}/reviewed-critical` | `aisha-comment.service.ts` |
| `PUT /BentoComment/{id}/reply` | `aisha-comment.service.ts` |
| `PUT /BentoComment/bulk/read` | `aisha-comment.service.ts` |
| `DELETE /BentoComment/bulk/reply` | `aisha-comment.service.ts` |
| `PUT /UserCommentOnSocial/{id}/reviewed-critical` | `user-comments.service.ts` |

### Data Collection
| Endpoint | Service |
|----------|---------|
| `POST /UserDataCollection/collect-brand-data` | `collected-posts.service.ts` |
| `POST /UserDataCollection/analyze-brand-data` | `collected-posts.service.ts` |
| `POST /UserPageDataCollection/collect-page-data` | `collected-posts.service.ts` |
| `POST /UserPageDataCollection/analyze-page-data` | `collected-posts.service.ts` |
| `PATCH /UserDataCollection/bulk/training-eligibility` | `collected-posts.service.ts` |

---

## Group 2: Standard Paginated List - `{ data: T[], pagination: {...} }`

**~25 endpoints** - Most common GET list pattern.

```typescript
// Shared structure (duplicated as PaginationMetadata, PaginationInfo, PaginationHeader)
{
  data: T[];
  pagination: {
    currentPage: number;
    itemsPerPage: number;
    totalItems: number;
    totalPages: number;
  };
}
```

| Response Type | Entity (T) | Feature | Service |
|---------------|-----------|---------|---------|
| `PaginatedResponse<InstagramPost>` | InstagramPost | social/collected-posts | collected-posts.service.ts |
| `PaginatedResponse<FacebookPost>` | FacebookPost | social/collected-posts | collected-posts.service.ts |
| `PaginatedResponse<TikTokPost>` | TikTokPost | social/collected-posts | collected-posts.service.ts |
| `NotificationsResponse` | Notification[] | notifications | notification.service.ts |
| `ContentHubAnalyticsResponse` | ContentHubAnalytics[] | content-hub | content-hub-analytics.service.ts |
| `FacebookAnalyticsResponse` | FacebookAnalytics[] | content-hub | facebook-analytics.service.ts |
| `AiGeneratedPostsApiResponse` | AiGeneratedPost[] | ai-generated-posts | ai-generated-posts.service.ts |
| `PaginatedUserCommentsResponse` | UserCommentOnSocialAPI[] | engagement-center | aisha-comment.service.ts |
| `PaginatedCommentsWithPostResponse` | CommentWithPost[] | engagement-center | aisha-comment.service.ts |
| `PaginatedInteractionHistoryResponse` | InteractionHistoryItem[] | engagement-center | aisha-comment.service.ts |
| `SentinelResponse` | CommentAgentTrace[] | engagement-center | sentinel.service.ts |
| `GetCustomImageGeneratorsResponse` | CustomImageGenerator[] | social/image-generator | custom-image-generator.service.ts |
| `CustomPostGeneratorListResponse` | CustomPostGenerator[] | social/custom-post-generator | custom-post-generator.service.ts |
| `GetCustomReelGeneratorsResponse` | CustomReelGenerator[] | social/reel-generator | custom-reel-generator.service.ts |
| `TargetAudienceListResponse` | TargetAudience[] | social/target-audience | target-audience.service.ts |
| `BentoSchedulersResponse` | BentoScheduler[] | aisha-scheduler | aisha-scheduler.service.ts |
| `Brand[]` | Brand | brand | brand.service.ts |
| `BrandPlan[]` | BrandPlan | brand-plan | brand-plan.service.ts |
| `PagePreference[]` | PagePreference | page-preference | page-preference.service.ts |
| `KnowledgeBankItem[]` | KnowledgeBankItem | knowledge-bank | knowledge-bank.service.ts |
| `BrandAsset[]` | BrandAsset | product-studio | brand-asset.service.ts |
| `AssetCollection[]` | AssetCollection | product-studio | asset-collection.service.ts |
| `AdvanceContentCreationRequest[]` | AdvanceContentCreationRequest[] | calendar/ai-planning | advance-content-request.service.ts |
| `CreditUsage[]` | CreditUsage[] | billing | billing.service.ts |
| `UserCommentOnSocialAPI[]` | UserCommentOnSocialAPI[] | engagement-center | aisha-comment.service.ts |

### Pagination Type Duplication

The pagination metadata structure is **duplicated under 3 different names**:

| Name | Location |
|------|----------|
| `PaginationMetadata` | notifications, content-hub, facebook-analytics, sentinel-types, users, target-audience, billing/credit-usage |
| `PaginationInfo` | collected-posts, image-generator, custom-post-generator, reel-generator, engagement-center |
| `PaginationHeader` | brand, aisha-scheduler, ai-generated-posts, brand-plan, page-preference |

---

## Group 3: Alternative Paginated - `{ items: T[], pagination: {...} }`

Same pagination structure but uses `items` key instead of `data`.

| Response Type | Entity | Feature |
|---------------|--------|---------|
| `UsersListResponse` | User[] | users (admin) |
| `TargetAudienceListResponse` | TargetAudience[] | social/target-audience (variant) |

---

## Group 4: Standard Mutation Response - `{ id, data, isSuccess, message }`

**~30+ endpoints** - Most common POST/PUT with body pattern.

```typescript
// The canonical form
interface ApiResponse<T> {
  id: number;
  data: T;
  isSuccess: boolean;
  message: string;
  errors?: Record<string, string[]>;
}
```

| Variant Name | `data` Type | Feature | Endpoints |
|--------------|-------------|---------|-----------|
| `ApiResponse<T>` | Generic `T` | social/image-generator | CustomImageGenerator create |
| `ApiResponse` | `unknown \| null` | social/persona | Persona profile update/delete |
| `MutationResponse` | N/A (no data field) | product-studio | BrandAsset create, bulk create |
| `KnowledgeMutationResponse` | `string` | knowledge-bank | KnowledgeBank create |
| `CreateBrandResponse` | `string` | brand | Brand create |
| `CreateBentoSchedulerResponse` | `string` | aisha-scheduler | Scheduler create |
| `CreateBentoAIContentResponse` | `string` | aisha-scheduler | AI content create |
| `ImproveContentResponse` | `string` | aisha-scheduler | Content improve |
| `PublishInstantlyResponse` | `string` | aisha-scheduler | Instant publish |
| `OnDemandGeneratePlanResponse` | `unknown` | brand-plan | Plan generate |
| `CustomPostGeneratorResponse` | `CustomPostGenerator \| null` | social/custom-post-generator | Post generator CRUD |
| `AudienceDefinitionResponse` | `AudienceDefinition \| null` | social/audience-definition | Audience def CRUD |
| `CustomPromptsResponse` | `CustomPrompts \| null` | social/custom-prompts | Prompts CRUD |
| `GuardrailsSafetyResponse` | `GuardrailsSafety \| null` | social/guardrails-safety | Guardrails CRUD |
| `ScheduleResponse` | `Schedule \| null` | scheduling | Schedule CRUD |
| `CreatePagePreferenceResponse` | `null` | page-preference | Page preference create |
| `ContactFormResponse` | `null` | contact | Contact form submit |
| `CancelInvitationResponse` | `null` | invitation | Cancel invitation |
| `AcceptInvitationResponse` | `null` | invitation | Accept invitation |
| `ResendInvitationResponse` | `null` | invitation | Resend invitation |
| `FacebookCallbackResponse` | `null` | social-connections/facebook | Facebook OAuth callback |
| `TwoFactorToggleResponse` | `null` | profile | Toggle 2FA |
| `TargetAudienceResponse` | `null` | social/target-audience | Target audience CRUD |
| `UserPostPreferenceResponse` | `null` | social/user-preferences | Post preference CRUD |
| `DataCollectionResponse` | `null` | social/data-collection | Data collection trigger |
| `CustomizationPreferenceResponse` | `null` | social/customization-preference | Customization upsert |
| `CustomReelGeneratorResponse` | `null` | social/reel-generator | Reel generator CRUD |

---

## Group 5: Lightweight Success Response - `{ isSuccess, message }`

**~8 endpoints** - Mutation without id/data fields.

| Response Type | Feature | Endpoint |
|---------------|---------|----------|
| `PublishImagePostResponse` | social/image-generator | PublishCustomPost |
| `PublishPostResponse` | social/custom-post-generator | PublishCustomPost |
| `PublishReelPostResponse` | social/reel-generator | PublishCustomPost |
| `UpdateCaptionResponse` | scheduling | Update caption |
| `MultiPlatformScheduleResults` | scheduling | Multi-platform schedule |
| `CreateConversationResponse` | aisha-chat | Start conversation |

---

## Group 6: Raw Array Responses - `T[]`

**~18 endpoints** - GET lists without pagination wrapper.

| Response Type | Entity | Feature |
|---------------|--------|---------|
| `BentoSchedulersResponse` | `BentoScheduler[]` | aisha-scheduler |
| `UserSocialTokensResponse` | `UserSocialToken[]` | social-connections/facebook |
| `FacebookPagesResponse` | `FacebookPage[]` | social-connections/facebook |
| `ConnectedPagesResponse` | `ConnectedPage[]` | social-connections/facebook |
| `InstagramDirectAccountsResponse` | `InstagramDirectAccount[]` | social-connections/instagram |
| `CollectedBrandDataResponse` | `CollectedBrandData[]` | social/collected-posts |
| `CustomPromptsListResponse` | `CustomPrompts[]` | social/custom-prompts |
| `AudienceDefinitionsResponse` | `AudienceDefinition[]` | social/audience-definition |
| `UserPostPreferencesResponse` | `UserPostPreference[]` | social/user-preferences |
| `PostingTimeResponse[]` | PostingTime[] | posting-time |
| `UserInvitation[]` | UserInvitation[] | invitation |
| `ContactMessage[]` | ContactMessage[] | contact |
| `CreditPackage[]` | CreditPackage[] | billing |
| `Notification[]` | Notification[] | notifications |
| `Brand[]` | Brand[] | brand |
| `PagePreference[]` | PagePreference[] | page-preference |
| `KnowledgeBankItem[]` | KnowledgeBankItem[] | knowledge-bank |
| `BrandAsset[]` | BrandAsset[] | product-studio |

---

## Group 7: Auth/OAuth Responses

**~12 endpoints** - Authentication-specific patterns.

| Response Type | Structure | Endpoint |
|---------------|-----------|----------|
| `LoginApiResponse` | `LoginResponse \| LoginTwoFactorResponse` | POST /account/login |
| `LoginResponse` | `{ token, refreshToken, user }` | POST /account/login (success) |
| `LoginTwoFactorResponse` | `{ requiresTwoFactor: true }` | POST /account/login (2FA) |
| `VerifyEmailResponse` | `{ isSuccess, message }` | POST /account/verify-email |
| `ForgotPasswordResponse` | `{ isSuccess, message }` | POST /account/forgot-password |
| `ResetPasswordResponse` | `{ isSuccess, message }` | POST /account/reset-password |
| `PasswordChangeResponse` | `{ isSuccess, message }` | POST /account/update-password |
| `FacebookAuthResponse` | `{ authUrl, state }` | GET /SocialMedia/auth/facebook |
| `FacebookCallbackResponse` | `{ data: null, isSuccess, message }` | POST /SocialMedia/auth/facebook/callback |
| `InstagramAuthResponse` | `{ authUrl }` | GET /InstagramDirect/auth/instagram |
| `InstagramCallbackResponse` | `{ isSuccess, message }` | POST /InstagramDirect/auth/instagram/callback |
| `TikTokAuthResponse` | `{ authUrl }` | GET /tiktok/auth/initiate |
| `TikTokCallbackResponse` | `{ message, displayName, avatarUrl, connectedAt }` | POST /tiktok/auth/callback |

### Signup Response
| Response Type | Endpoint |
|---------------|----------|
| `SignupResponse` | POST /account/register |
| `VerifyOtpResponse` | POST /Account/verify-otp |
| `ResendOtpResponse` | POST /auth/resend-otp |

---

## Group 8: Analytics/DTO Responses

**~20 endpoints** - Complex metric objects for dashboards and reports.

| Response Type | Feature | Description |
|---------------|---------|-------------|
| `BrandAnalyticsResponse` | brand-analytics | Full brand analytics (platforms, combined, healthScore, engagementTrend) |
| `AllBrandsAnalyticsResponse` | brand-analytics | Multi-brand analytics summary |
| `AdminDashboardSummaryDto` | admin-dashboard | Admin dashboard aggregates |
| `AdminSupportSummaryDto` | admin-dashboard | Support ticket summary |
| `UsageAnalyticsDto` | admin-dashboard | Usage metrics |
| `ContentGenerationInsightsDto` | admin-dashboard | Content generation stats |
| `ConversationIntelligenceDto` | admin-dashboard | Conversation analytics |
| `ContentQualityMetricsDto` | admin-dashboard | Quality scores |
| `SystemHealthDto` | admin-dashboard | System health metrics |
| `ActiveUserChartDto` | admin-dashboard | User activity chart data |
| `ContentSummaryDto` | admin-dashboard | Content aggregates |
| `ConversationSummaryMetricsDto` | admin-dashboard | Conversation summary |
| `ConversationTimingDto` | admin-dashboard | Conversation timing patterns |
| `ConversationMonthlyDto` | admin-dashboard | Monthly conversation trends |
| `PublishingSocialStatsDto` | admin-dashboard | Publishing metrics |
| `ContentPublishingAnalyticsDto` | admin-dashboard | Publishing analytics |
| `CompositeAnalyticsDto[]` | content-hub | Content hub analytics (paginated) |
| `CompositeAnalyticsHistoryDto[]` | content-hub | Analytics history |
| `BestContentChartData` | brand | Chart data by platform/content type |
| `PlatformAnalytics` | brand-analytics | Per-platform metrics with trends |
| `CombinedAnalytics` | brand-analytics | Cross-platform combined metrics |
| `ContentStats` | brand-analytics | Content generation/publishing stats |
| `HealthScore` | brand-analytics | Brand health scoring |
| `EngagementTrend` | brand-analytics | Engagement period comparison |

### Dashboard Summary Endpoints
| Endpoint | Response |
|----------|----------|
| `GET /Dashboard/summary` | DashboardSummary |
| `GET /Dashboard/latest-ai-activity` | LatestAiActivity |
| `GET /Dashboard/recent-ai-activity` | RecentAiActivity |
| `GET /Dashboard/upcoming-ai-activity` | UpcomingAiActivity |
| `GET /Dashboard/pending-decisions` | PendingDecisions |
| `GET /Dashboard/brands` | BrandsDashboardSummary |

---

## Group 9: Count/Summary Responses

**~8 endpoints** - Aggregate counts and status objects.

| Response Type | Feature | Description |
|---------------|---------|-------------|
| `CommentCountResponse` | engagement-center | Comment status counts (replyNotGenerated, aiReplyGenerated, etc.) |
| `DashboardSummary` | dashboard | Dashboard aggregates (activeBrands, scheduledContentsToday) |
| `DashboardBrandsResponse` | dashboard | Brand health counts + summaries |
| `AutomationStatusResponse` | dashboard | Automation status with page/brand statuses |
| `UserCreditResponse` | billing | Credit balance + total purchased |
| `CheckoutSessionResponse` | billing | Stripe session ID + URL |
| `OnboardingStatus` | brand | Onboarding completion per page |
| `DataCollectionStatus[]` | brand | Data collection progress per page |

---

## Group 10: Single Entity Responses

**~20 endpoints** - GET by ID returns raw entity with no wrapper.

| Type | Endpoint Pattern | Feature |
|------|-----------------|---------|
| `Brand` | `GET /Brand/{id}` | brand |
| `BentoScheduler` | `GET /BentoScheduler/{id}` | aisha-scheduler |
| `BentoAIContent` | `GET /BentoAIContent/{id}` | aisha-scheduler |
| `AiGeneratedPost` | `GET /aiGeneratedPost/{id}` | ai-generated-posts |
| `KnowledgeBankItem` | `GET /KnowledgeBank/{id}` | knowledge-bank |
| `BrandAsset` | `GET /BrandAsset/{id}` | product-studio |
| `AssetCollection` | `GET /AssetCollection/{id}` | product-studio |
| `PagePreference` | `GET /PagePreference/{id}` | page-preference |
| `BrandPlan` | `GET /BrandPlan/{id}` | brand-plan |
| `CustomImageGenerator` | `GET /CustomImageGenerator/{id}` | social/image-generator |
| `CustomPostGenerator` | `GET /CustomPostGenerator/{id}` | social/custom-post-generator |
| `CustomReelGenerator` | `GET /CustomReelGenerator/{id}` | social/reel-generator |
| `GuardrailsSafety` | `GET /GuardrailsAndSafety/{id}` | social/guardrails-safety |
| `CustomPrompts` | `GET /CustomPrompts/{id}` | social/custom-prompts |
| `AudienceDefinition` | `GET /AudienceDefinition/{id}` | social/audience-definition |
| `TargetAudience` | `GET /TargetAudience/{id}` | social/target-audience |
| `Notification` | `GET /Notification/{id}` | notifications |
| `ContactMessage` | `GET /ContactMessage/{id}` | contact |
| `BentoConversation` | `GET /BentoConversation/{id}` | aisha-chat |
| `UserDetail` | `GET /AdminUser/{id}` | users |
| `AuthUser` | `GET /account/currentuser` | auth |

---

## Group 11: Platform Comment/Message APIs (Direct Facebook/Instagram)

**~15 endpoints** - Raw platform API proxies. Most return `void` or platform-native response shapes.

| Method | Endpoint | Response | Feature |
|--------|----------|----------|---------|
| GET | `/FacebookComment/posts/{postId}/comments` | Platform comments[] | social-connections/facebook |
| POST | `/FacebookComment/comments/{commentId}/reply` | `void` | social-connections/facebook |
| GET | `/FacebookComment/comments/{commentId}` | Platform comment | social-connections/facebook |
| DELETE | `/FacebookComment/comments/{commentId}` | `void` | social-connections/facebook |
| POST | `/FacebookComment/comments/{commentId}/hide` | `void` | social-connections/facebook |
| POST | `/FacebookComment/comments/{commentId}/like` | `void` | social-connections/facebook |
| DELETE | `/FacebookComment/comments/{commentId}/like` | `void` | social-connections/facebook |
| GET | `/FacebookMessage/conversations` | Platform conversations[] | social-connections/facebook |
| GET | `/FacebookMessage/conversations/{id}/messages` | Platform messages[] | social-connections/facebook |
| POST | `/FacebookMessage/messages/send` | `void` | social-connections/facebook |
| POST | `/FacebookMessage/conversations/{id}/read` | `void` | social-connections/facebook |
| GET | `/FacebookMessage/messages/recent` | Platform messages[] | social-connections/facebook |
| GET | `/InstagramComment/media/{mediaId}/comments` | Platform comments[] | social-connections/instagram |
| POST | `/InstagramComment/comments/{commentId}/reply` | `void` | social-connections/instagram |
| DELETE | `/InstagramComment/comments/{commentId}` | `void` | social-connections/instagram |
| GET | `/InstagramComment/media/{mediaId}/comment-users` | Platform users[] | social-connections/instagram |

---

## Group 12: Delete Response Wrappers

Endpoints that return a structured delete confirmation rather than void.

| Response Type | Endpoint | Feature |
|---------------|----------|---------|
| `DeleteResponse` | `DELETE /SocialContentDeletion/comment/delete/{commentId}` | social-content-deletion |
| `DeleteResponse` | `DELETE /SocialContentDeletion/comment/ai-reply-delete/{commentId}` | social-content-deletion |
| `DeleteResponse` | `DELETE /SocialContentDeletion/post/collected` | social-content-deletion |
| `DeletePublishedPostResponse` | `DELETE /SocialContentDeletion/post/{schedulerId}` | social-content-deletion |
| `DeleteContactResponse` | `DELETE /ContactMessage/{id}` | contact |
| `DeleteConversationResponse` | `DELETE /BentoConversation/{id}` | aisha-chat |
| `ArchiveConversationResponse` | `PUT /BentoConversation/{id}/archive` | aisha-chat |

---

## Group 13: AI Generation/Content Responses

Endpoints related to AI content generation and processing.

| Response Type | Endpoint | Feature |
|---------------|----------|---------|
| `ContentRequestStatusDto` | `GET /BentoConversation/content-request/{requestId}` | aisha-chat |
| `RegenerateImageResponse` | `POST /BentoAIContent/regenerate-image` | aisha-scheduler |
| `TrainAIResponse` | `POST /UserDataTrain/TrainWithUserData` | ai-training |
| `{ output: string }` | `POST /CustomPrompts/test-template` | social/custom-prompts |
| `{ description: string }` | `POST /CustomPrompts/generate-brand-voice` | social/custom-prompts |
| `{ description: string }` | `POST /AudienceDefinition/generate-persona` | social/audience-definition |

---

## Group 14: Invitation & Contact Responses

| Response Type | Endpoint | Feature |
|---------------|----------|---------|
| `SendInviteResponse` | `POST /sendinvite` | invitation |
| `InvitationValidationResponse` | `GET /SendInvite/validate` | invitation |
| `ContactFormResponse` | `POST /ContactMessage` | contact |

---

## Consolidation Opportunities

### High Priority

1. **PaginationMetadata** - Duplicated 10+ times across features as `PaginationMetadata`, `PaginationInfo`, and `PaginationHeader`. All structurally identical. Should be consolidated into a single shared type in `types/`.

2. **ApiResponse<T>** - The mutation response pattern `{ id, data, isSuccess, message }` has 20+ named variants. Should use a single generic `ApiResponse<T>` from `types/`.

3. **ConnectedPage** - Defined in 5+ locations (`brand/types`, `image-generator/types`, `custom-post-generator/types`, `reel-generator/types`, `facebook/types`, `users/types`) with slightly different fields.

### Medium Priority

4. **SentimentAnalysis** - Defined in 4 locations (`types/aisha-chat.ts`, `aisha-scheduler/types`, `ai-generated-posts/types`, `custom-post-generator/types`) with different structures.

5. **Void responses** - ~60 endpoints return `void`. Consider a shared `MutationResult` type for consistency, even if it's just `Promise<void>`.

6. **Auth `{ isSuccess, message }` pattern** - Many auth responses share this shape. Could be typed as `AuthActionResponse`.

### Low Priority

7. **Analytics DTOs** - Each analytics endpoint has its own DTO. Some overlap in structure (chart data, trends, comparisons) that could be abstracted.

8. **Delete responses** - `DeleteResponse`, `DeletePublishedPostResponse`, `DeleteContactResponse`, etc. could share a common `DeleteResult` interface.
