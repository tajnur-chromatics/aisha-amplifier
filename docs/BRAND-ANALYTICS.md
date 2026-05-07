# Brand Analytics

Brand-level analytics dashboard that aggregates social media performance, content stats, health scoring, and engagement trends across all connected platforms.

## Architecture

```mermaid
graph TD
    A["/analytics page"] --> B[BrandAnalyticsContainer]
    B -->|"brandId = null"| C[All Brands View]
    B -->|"brandId selected"| D[Single Brand View]

    C --> C1[OverviewStatsSection]
    C --> C2[ContentStatsSection]
    C --> C3[AllBrandsTableSection]

    D --> T[AnimatedTabs]
    T -->|Overview| D1[OverviewStatsSection]
    T -->|Overview| D2[HealthScoreSection]
    T -->|Overview| D3[EngagementTrendSection]
    T -->|Overview| D4[TrendChartsSection]
    T -->|Platforms| D5[PlatformBreakdownSection]
    T -->|Content| D6[ContentStatsSection]
    T -->|Top Posts| D7[TopPostsSection]

    B --> S1[BrandSelector]
    B --> S2[PeriodSelector]

    style B fill:#f9f,stroke:#333
    style C fill:#bbf,stroke:#333
    style D fill:#bfb,stroke:#333
```

### Data Flow

```mermaid
sequenceDiagram
    participant UI as Container
    participant Hook as useQuery Hook
    participant API as /BrandAnalytics
    participant Cache as React Query Cache

    UI->>Hook: useBrandAnalytics(brandId, period)
    Hook->>Cache: Check ["brandAnalytics", brandId, period]
    alt Cache hit (< 5min stale)
        Cache-->>Hook: Cached data
    else Cache miss
        Hook->>API: GET /BrandAnalytics/{brandId}?Period=30d
        API-->>Hook: BrandAnalyticsResponse
        Hook->>Cache: Store with 5min staleTime
    end
    Hook-->>UI: { data, isLoading, isFetching, error }
```

## UI Components

| Component | Lines | Purpose |
| --- | --- | --- |
| `BrandAnalyticsContainer` | 224 | Orchestrator - view switching, state, controls |
| `OverviewStatsSection` | 155 | Hero + secondary stat cards with NumberTicker |
| `HealthScoreSection` | 133 | SVG gauge + sub-score breakdown with badges |
| `EngagementTrendSection` | 240 | Period comparison metrics, peak/low days, platform trends |
| `TrendChartsSection` | 89 | Engagement/Reach/Follower area charts |
| `PlatformBreakdownSection` | 159 | Per-platform cards with sparklines |
| `ContentStatsSection` | 317 | Pipeline + type pie charts, activity bar chart |
| `TopPostsSection` | 201 | Ranked post grid with thumbnails |
| `AllBrandsTableSection` | 283 | Sortable brand comparison table |

### Shared UI

| Component | Purpose |
| --- | --- |
| `InfoPopover` | Hover/click info icon with accessible `<button>` trigger |
| `MetricChangeBadge` | Colored +/-% badge |
| `HealthScoreGauge` | Animated SVG donut gauge |
| `BrandSelector` | All Brands pill + brand dropdown picker |
| `PeriodSelector` | 7D/30D/90D/12M/All toggle with animated indicator |
| `AnalyticsSkeleton` | Loading skeleton matching the all-brands layout |
| `ChartTooltip` | Shared Recharts tooltip component + style constant |

## API Endpoints

### Single Brand Analytics

```
GET /api/BrandAnalytics/{brandId}?Period={period}
```

**Parameters:**
- `brandId` (path) - Numeric brand ID
- `Period` (query) - Time range: `7d`, `30d`, `90d`, `12m`, `all`

### All Brands Overview

```
GET /api/BrandAnalytics/all?Period={period}
```

**Parameters:**
- `Period` (query) - Time range: `7d`, `30d`, `90d`, `12m`, `all`

---

## Response Schema

### Single Brand Response

```typescript
interface BrandAnalyticsResponse {
  brandId: number;
  brandName: string;
  period: string; // "7d", "14d", "30d", "60d", "90d"
  platforms: PlatformAnalytics[];
  combined: CombinedAnalytics;
  contentStats: ContentStats;
  healthScore: HealthScore;
  engagementTrend: EngagementTrend;
}
```

### All Brands Response

```typescript
interface AllBrandsAnalyticsResponse {
  totalBrands: number;
  totalConnectedPages: number;
  combined: CombinedAnalytics;
  contentStats: ContentStats;
  brands: BrandSummary[];
}
```

---

## Data Sections

### 1. Platform Analytics (`platforms[]`)

Per-platform metrics for each connected social account.

| Field | Type | Display Label | Description |
|-------|------|---------------|-------------|
| `platform` | `"facebook" \| "instagram" \| "tiktok"` | - | Platform identifier |
| `pageName` | `string` | Page Name | Connected page/account name |
| `pageId` | `string` | - | Platform page ID |
| `followerCount` | `number \| null` | Followers | Total followers on this page |
| `mediaCount` | `number \| null` | Total Posts | Lifetime posts on this page |
| `totalReach` | `number \| null` | Reach | Unique accounts that saw content this period |
| `totalImpressions` | `number \| null` | Interactions | Total interactions this period |
| `profileViews` | `number \| null` | Profile Views | Profile page visits |
| `websiteClicks` | `number \| null` | Link Taps | Bio link clicks |
| `totalPosts` | `number` | Posts This Period | Posts published in selected range |
| `totalLikes` | `number` | Likes | Total likes this period |
| `totalComments` | `number` | Comments | Total comments this period |
| `totalShares` | `number` | Shares | Total shares this period |
| `avgLikesPerPost` | `number` | Avg Likes/Post | Average likes per post |
| `avgCommentsPerPost` | `number` | Avg Comments/Post | Average comments per post |
| `engagementRate` | `number` | Engagement Rate | (likes + comments) / (followers x posts) x 100 |
| `insightsFetchFailed` | `boolean` | - | Whether platform insights API failed |
| `insightsError` | `string \| null` | - | Error message if insights fetch failed |

**Nested arrays in each platform:**

#### `topPosts[]`

| Field | Type | Description |
|-------|------|-------------|
| `postId` | `string` | Platform post ID |
| `caption` | `string` | Post caption/text |
| `mediaUrl` | `string` | Media URL (image/video) |
| `mediaType` | `"IMAGE" \| "VIDEO" \| "CAROUSEL"` | Content format |
| `permalink` | `string` | Link to post on platform |
| `postedOn` | `string` | ISO 8601 timestamp |
| `likes` | `number` | Like count |
| `comments` | `number` | Comment count |
| `shares` | `number` | Share count |
| `totalEngagement` | `number` | likes + comments + shares |

#### `followerTrend[]`, `reachTrend[]`, `engagementTrend[]`

```typescript
{ date: string; value: number }[]
```

Daily data points for line/area charts.

#### `contentTypeBreakdown[]`

| Field | Type | Description |
|-------|------|-------------|
| `contentType` | `"Photo" \| "Video" \| "Carousel" \| "Reel"` | Format type |
| `postCount` | `number` | Posts of this type |
| `avgEngagement` | `number` | Average engagement for this type |
| `percentOfTotal` | `number` | Percentage of all posts (0-100) |

---

### 2. Combined Analytics (`combined`)

Aggregated metrics across all connected platforms.

| Field | Type | Display Label |
|-------|------|---------------|
| `totalFollowers` | `number` | Total Followers |
| `totalPosts` | `number` | Total Posts |
| `totalLikes` | `number` | Total Likes |
| `totalComments` | `number` | Total Comments |
| `totalShares` | `number` | Total Shares |
| `totalReach` | `number \| null` | Total Reach |
| `totalImpressions` | `number \| null` | Total Interactions |
| `overallEngagementRate` | `number` | Avg Engagement Rate |
| `connectedPlatforms` | `number` | Connected Platforms |

---

### 3. Content Stats (`contentStats`)

AI content generation and publishing activity.

| Field | Type | Display Label |
|-------|------|---------------|
| `totalGenerated` | `number` | Content Created |
| `totalPublished` | `number` | Published |
| `totalScheduled` | `number` | Scheduled |
| `totalDraft` | `number` | Drafts |
| `totalFailed` | `number` | Failed |
| `imagesGenerated` | `number` | Images Created |
| `videosGenerated` | `number` | Videos Created |
| `textOnlyGenerated` | `number` | Text Posts Created |

**Trend arrays:**

- `generatedTrend[]` - `{ date: string; value: number }[]` - Daily AI content generation
- `publishedTrend[]` - `{ date: string; value: number }[]` - Daily published posts

---

### 4. Health Score (`healthScore`)

Brand health assessment (0-100 scale).

| Field | Type | Display Label | Description |
|-------|------|---------------|-------------|
| `score` | `number` | Brand Health | Overall score 0-100 |
| `grade` | `string` | Grade | "Excellent" (80+), "Good" (60-79), "Fair" (40-59), "Needs Work" (<40) |
| `trendDirection` | `"up" \| "down" \| "stable"` | Trend | Direction of health score |
| `growthScore` | `number` | Growth | Follower growth (0-100) |
| `engagementScore` | `number` | Engagement | Audience interaction (0-100) |
| `consistencyScore` | `number` | Consistency | Posting frequency (0-100) |
| `responsivenessScore` | `number` | Responsiveness | Reply speed (0-100) |
| `contentQualityScore` | `number` | Content Quality | Per-post quality (0-100) |

---

### 5. Engagement Trend (`engagementTrend`)

Period-over-period comparison with AI-generated insights.

| Field | Type | Display Label |
|-------|------|---------------|
| `verdict` | `"rising" \| "declining" \| "stable" \| "insufficient_data"` | Trend Status |
| `summary` | `string` | Trend Summary |
| `likesChangePercent` | `number` | Likes Change % |
| `commentsChangePercent` | `number` | Comments Change % |
| `engagementChangePercent` | `number` | Engagement Change % |
| `reachChangePercent` | `number \| null` | Reach Change % |
| `postFrequencyChangePercent` | `number` | Posting Frequency Change % |

**Period comparison:**

```typescript
interface PeriodStats {
  from: string;           // ISO 8601
  to: string;             // ISO 8601
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  totalEngagement: number;
  avgEngagementPerPost: number;
  totalReach: number | null;
  engagementRate: number;
}
```

- `currentPeriod` - Stats for selected timeframe
- `previousPeriod` - Stats for comparison baseline (same length, preceding the current)

**Per-platform trends:**

```typescript
interface PlatformTrend {
  platform: string;
  pageName: string;
  verdict: "rising" | "declining" | "stable";
  engagementChangePercent: number;
  avgEngagementCurrent: number;
  avgEngagementPrevious: number;
}
```

**Best/worst days:**

```typescript
{ date: string; value: number }
```

---

### 6. All Brands Summary (`brands[]` in `/all` endpoint)

| Field | Type | Display Label |
|-------|------|---------------|
| `brandId` | `number` | - |
| `brandName` | `string` | Brand |
| `followerCount` | `number` | Followers |
| `engagementRate` | `number` | Engagement Rate |
| `contentGenerated` | `number` | Created |
| `contentPublished` | `number` | Published |
| `healthScore` | `number` | Health Score |
| `trendDirection` | `"up" \| "down" \| "stable"` | Trend |
| `connectedPlatforms` | `number` | Platforms |

---

## Nullable Fields

Several platform-level fields can be `null` when the platform's Insights API doesn't return them or when there's no data:
- `followerCount`, `mediaCount`, `totalReach`, `totalImpressions`, `profileViews`, `websiteClicks`
- `reachChangePercent` in engagement trend

Display `--` or `N/A` for null values in the UI.

## Error States

- `insightsFetchFailed: true` on a platform means insights couldn't be fetched. Show a warning banner for that platform with `insightsError` message.
- Trend arrays (`followerTrend`, `reachTrend`, `engagementTrend`) may be empty - show "No data for this period" state.
- `topPosts[]` may be empty - show empty state.

## Route

- Single brand: `/analytics` (under brand layout, uses `brandId` from URL)
- All brands overview: `/analytics` (under main private layout, no brand selected)

## Period Selector

Default period is `30d`. Available options: 7d, 30d, 90d, 12m, all. Passed as query param `Period` to the API.
