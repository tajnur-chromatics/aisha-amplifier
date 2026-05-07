# Admin Dashboard (New)

Comprehensive admin analytics dashboard with container/presentation architecture. Provides detailed insights into users, content, conversations, publishing, support, and system health.

## Key Files

### `components/containers/`

Data-fetching container components that wire hooks to presentation layers:

- `dashboard-overview-container.tsx` -- Summary overview (users, conversations, connected accounts)
- `analytics-container.tsx` -- Active user chart and analytics
- `content-insights-cotainer.tsx` -- Content generation insights
- `content-quality-container.tsx` -- Content quality metrics
- `conversations-container.tsx` -- Conversation summary, timing, and monthly data
- `published-content-container.tsx` -- Published content stats
- `support-summary-container.tsx` -- Support ticket summary
- `usage-analytics-container.tsx` -- Platform usage analytics
- `user-engagement-container.tsx` -- User engagement metrics
- `troubleshoot-container.tsx` -- Error troubleshooting data

### `components/layers/`

Presentation components that render charts, cards, and data visualizations.

### `components/ui/`

- `admin-dashboard-header.tsx` -- Dashboard header with navigation
- `publishing-analytics-filter.tsx` -- Filter controls for publishing analytics (date range, platform, content type)

### `hooks/`

- `use-admin-new-endpoints.ts` -- 15 TanStack Query hooks for admin API endpoints (dashboard data, active users, content summary, conversations, support, system health, usage analytics, content insights, conversation intelligence, content quality, publishing stats, error troubleshooting, user engagement)
- `use-publishing-analytics.ts` -- Publishing analytics hook with date/platform/content-type filtering

### `types/`

- `admin-dashboard-types.ts` -- Response types for all admin dashboard endpoints
- `publishing-analytics.types.ts` -- Types for publishing analytics filters and responses

## Usage

The containers are composed into the admin dashboard page. Each container fetches its own data via hooks and passes it to the corresponding presentation layer. Most hooks accept a `days` parameter (default 30) for time-range filtering.
