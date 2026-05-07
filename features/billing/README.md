# Billing Feature

Displays credit balance overview, usage history, and credit purchasing for the authenticated user.

**Route:** `app/(private)/(brand)/billing/page.tsx` renders `BillingContainer`.
**Route:** `app/(private)/(brand)/billing/credit-packages/page.tsx` renders `CreditPackagesContainer`.
**Badge:** `UserCreditBadge` is rendered in the private layout header (`components/layout/private/header/`) for non-admin users.

## APIs

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/Billing/user-credit` | GET | Returns `balance` and `totalPurchased` |
| `/api/Billing/credit-usage` | GET | Returns paginated, filterable credit usage history |
| `/api/CreditPackage?IsActive=true` | GET | Returns active credit packages with pricing and credit amounts |
| `/api/Stripe/checkout-session` | POST | Creates a Stripe checkout session. Payload: `{ creditPackageId }`. Returns `{ checkoutUrl, sessionId }` |

### Credit Usage Query Parameters

| Param | Type | Description |
| --- | --- | --- |
| `BrandId` | number | Filter by brand |
| `UserPageTokenId` | number | Filter by connected page (requires `BrandId`) |
| `TransactionType` | enum (1=Credit, 2=Debit) | Filter by transaction direction |
| `Operation` | enum | Filter by specific operation (see values below) |
| `StartDate` | datetime | Filter from date |
| `EndDate` | datetime | Filter to date |
| `PageNumber` | number | Pagination page (default 1) |
| `PageSize` | number | Items per page (default 10, options: 10/20/30/50) |

Pagination metadata is returned in the `pagination` response header as JSON.

### CreditUsageOperation Enum Values

Grouped by category (matches the filter dropdown). Defined in `credit-usage-types.ts`.

| Group | Value | Code | Label |
| --- | --- | --- | --- |
| **Credit Operations** | 10101 | `Purchase` | Purchase |
| | 10201 | `Gift` | Gift |
| | 10301 | `Bonus` | Bonus |
| | 10401 | `Refund` | Refund |
| | 10501 | `Adjustment` | Adjustment |
| | 10601 | `Transfer` | Transfer |
| | 10701 | `Compensation` | Compensation |
| | 10801 | `Promotion` | Promotion |
| | 10901 | `Rollback` | Rollback |
| **Chat** | 20101 | `Chat` | Chat |
| | 20102 | `ConversationTitle` | Conversation Title |
| | 20103 | `ChatToolCall` | Chat Tool Call |
| **Agent** | 20201 | `AgentPlanning` | Agent Planning |
| | 20202 | `AgentSynthesis` | Agent Synthesis |
| **Content** | 20301 | `ContentAnalysis` | Content Analysis |
| | 20302 | `ContentModeration` | Content Moderation |
| | 20303 | `ContentMetadata` | Content Metadata |
| | 20304 | `CaptionGeneration` | Caption Generation |
| | 20305 | `ImproveCaption` | Improve Caption |
| **Image** | 20401 | `ImageGeneration` | Image Generation |
| | 20402 | `ImageCreative` | Image Creative |
| | 20403 | `ImageCreativeVideoFrame` | Image Creative Video Frame |
| | 20404 | `ImageEditorAnalyzeTransform` | Image Editor Analyze Transform |
| | 20405 | `ImageSummary` | Image Summary |
| **Video** | 20501 | `VideoGeneration` | Video Generation |
| | 20502 | `VideoCreative` | Video Creative |
| | 20503 | `VideoSummary` | Video Summary |
| **Analytics** | 20601 | `SentimentAnalysis` | Sentiment Analysis |
| | 20602 | `ThumbnailAnalysis` | Thumbnail Analysis |
| | 20603 | `DashboardSummary` | Dashboard Summary |
| | 20604 | `AnalyticsInsights` | Analytics Insights |
| **Brand & Page** | 20701 | `PagePreference` | Page Preference |
| | 20702 | `BrandAnalysis` | Brand Analysis |
| | 20703 | `BrandPlan` | Brand Plan |
| **Knowledge** | 20801 | `KnowledgeSummary` | Knowledge Summary |
| | 20802 | `KeywordExtraction` | Keyword Extraction |
| | 20803 | `KnowledgeChunkSummary` | Knowledge Chunk Summary |
| **Posting** | 20901 | `PostingTime` | Posting Time |
| | 20902 | `PostingPlan` | Posting Plan |
| **Comments** | 21001 | `CommentReply` | Comment Reply |
| | 21002 | `CommentReasoning` | Comment Reasoning |
| **AI Search** | 21101 | `AiSearchIntent` | AI Search Intent |
| | 21102 | `AiSearchSummarizePage` | AI Search Summarize Page |
| | 21103 | `AiSearchSummarizePost` | AI Search Summarize Post |
| | 21104 | `AiSearchFilterPost` | AI Search Filter Post |
| | 21105 | `AiSearchFilterComment` | AI Search Filter Comment |
| | 21106 | `AiSearchFilterPage` | AI Search Filter Page |
| | 21107 | `AiSearchRankPost` | AI Search Rank Post |
| | 21108 | `AiSearchComparePage` | AI Search Compare Page |
| | 21109 | `AiSearchComparePost` | AI Search Compare Post |
| | 21110 | `AiSearchComparePeriodPage` | AI Search Compare Period Page |
| | 21111 | `AiSearchComparePeriodPost` | AI Search Compare Period Post |
| | 21112 | `AiSearchExplainPage` | AI Search Explain Page |
| | 21113 | `AiSearchExplainPost` | AI Search Explain Post |
| | 21114 | `AiSearchRecommendPage` | AI Search Recommend Page |
| | 21115 | `AiSearchRecommendPost` | AI Search Recommend Post |
| | 21116 | `AiSearchPredictPage` | AI Search Predict Page |
| | 21117 | `AiSearchPredictPost` | AI Search Predict Post |
| | 21118 | `AiSearchCreateContentIdea` | AI Search Create Content Idea |
| | 21119 | `AiSearchConverse` | AI Search Converse |
| | 21120 | `AiSearchReflect` | AI Search Reflect |
| **Assets** | 21201 | `AssetTagGeneration` | Asset Tag Generation |
| | 21202 | `AssetImageAnalysis` | Asset Image Analysis |
| **Other** | 0 | `Unknown` | Unknown |
| | 21301 | `PersonaProfile` | Persona Profile |

## Table Columns

The usage history table displays these columns:

| Column | Description |
| --- | --- |
| Operation | Operation label from `OPERATION_LABELS` map |
| Type | Credit/Debit badge (green/violet) |
| Brand | Brand name with connected page name below (or `-` if none) |
| Status | Success (checkmark) or Failed (X icon, tooltip shows error message) |
| Tokens | Total tokens with input/output breakdown on hover |
| Credits | Total credits used (+ prefix for credit, - for debit) with input/output breakdown on hover |
| Time | Response time in milliseconds |

## Structure

```
features/billing/
  components/
    billing-container.tsx              # Page layout - header with "Buy Credits" CTA, overview cards, filters, and table
    credit-overview-cards.tsx           # Three cards: Available Balance, Total Purchased, Total Used (with progress bar)
    credit-packages-container.tsx       # Credit packages page - premium card grid with MagicUI effects and Stripe checkout
    credit-usage-filters.tsx            # Filter bar: brand, connected page, transaction type, operation (grouped), date range
    credit-usage-table.tsx              # Usage history table with pagination controls (first/prev/next/last)
    user-credit-badge.tsx               # Navbar credit badge - links to /billing, shows low-balance ping indicator
  hooks/
    use-checkout-session.ts            # TanStack Query mutation for creating Stripe checkout sessions
    use-credit-packages.ts             # TanStack Query hook for fetching active credit packages
    use-credit-usage.ts                # TanStack Query hook with filter/pagination state
    use-user-credit.ts                 # TanStack Query hook for balance data
  services/
    billing-service.ts                 # API service (getUserCredit, getCreditUsage, getCreditPackages, createCheckoutSession)
  types/
    credit-package-types.ts            # CreditPackage, CheckoutSessionResponse, CreateCheckoutSessionPayload
    credit-usage-types.ts              # CreditUsage, enums, filter params, pagination
    user-credit-types.ts               # UserCreditResponse
```

## Cross-Feature Dependencies

- **`features/brand/hooks`** - `useBrands` and `useConnectedPages` are used in the filter bar to populate brand and connected page dropdowns.
- **`components/layout/private/header/`** - Renders `UserCreditBadge` for non-admin users.
- **`components/magicui/number-ticker`** - Animated number display in overview cards, badge, and credit packages.
- **`components/magicui/border-beam`** - Animated border highlight on the featured credit package card.
- **`components/magicui/shimmer-button`** - Premium CTA button on the featured credit package card.

## Key Patterns

- **useUserCredit** - Reused by both the navbar badge and the overview cards. 1-minute stale time, 5-minute garbage collection time.
- **useCreditUsage** - Manages pagination + filter state internally. Changing any filter resets to page 1. Same stale/gc times.
- **Negative balance clamping** - Backend may return negative balances (over-usage). `useUserCredit` clamps display to 0 via `Math.max(0, rawBalance)` but exposes `rawBalance` for the badge tooltip warning.
- **Low balance threshold** - When balance <= 10 credits, overview cards and badge switch to red/orange color scheme. Badge shows a pulsing red ping indicator.
- **Badge error handling** - `UserCreditBadge` renders nothing (`return null`) on fetch error to avoid showing stale/broken data.
- **Connected page filter** - The page dropdown is disabled until a brand is selected. Changing brands clears the page selection.
- **Pagination header** - Parsed from the Axios response `headers["pagination"]` (JSON string). Falls back to defaults on parse failure.
- **Enums** - `TransactionType` and `CreditUsageOperation` are defined with label maps (`TRANSACTION_TYPE_LABELS`, `OPERATION_LABELS`) and grouped via `OPERATION_GROUPS` for the filter dropdown.
- **Credit packages** - `useCreditPackages` fetches active packages with 5-minute stale time. The middle package is auto-selected as "Most Popular" (featured). Featured card gets BorderBeam animation and ShimmerButton CTA.
- **Checkout flow** - `useCheckoutSession` mutation posts to `/api/Stripe/checkout-session` and redirects to the returned `checkoutUrl` on success. Error triggers a toast notification.