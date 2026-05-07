# Content Hub

Analytics and engagement dashboard for published social media content. Aggregates performance metrics (engagement rate, reach, impressions, sentiment) across Facebook and Instagram, with detailed per-post analytics, historical trending, and AI-generated reasoning insights.

## Key Files

- `components/containers/content-hub-container.tsx` -- Main container for the content hub page
- `components/containers/content-hub-feed-container.tsx` -- Feed view container with filtering and pagination
- `components/ui/ai-analysis-card.tsx` -- Displays AI-generated analysis and reasoning for a post
- `components/ui/comment-card.tsx` -- Renders a single comment on a post
- `components/ui/comment-reply-card.tsx` -- Renders a reply to a comment
- `components/ui/content-hub-filter-drawer.tsx` -- Filter drawer for the main content hub list
- `components/ui/custom-badge.tsx` -- Reusable badge component for grades and labels
- `components/ui/deep-insight-sheet.tsx` -- Sheet displaying deep analytics insights for a post
- `components/ui/engagement-timeline-chart.tsx` -- Chart showing engagement metrics over time
- `components/ui/feed-feature-card.tsx` -- Card component for each post in the feed view
- `components/ui/feed-filter-sheet.tsx` -- Mobile-friendly filter sheet for the feed
- `components/ui/realtime-interaction-chart.tsx` -- Real-time interaction data chart
- `components/ui/video-player-modal.tsx` -- Modal for playing post videos
- `hooks/use-content-hub-analytics.ts` -- Query hooks for analytics list, detail (with polling for AI reasoning), history, and combined detail+history
- `hooks/use-content-hub-analytics-infinite.ts` -- Infinite scroll query hook for analytics feed
- `hooks/use-facebook-analytics.ts` -- Query hooks for Facebook-specific analytics, single post, and chart data
- `hooks/use-comments-by-post.ts` -- Query hook for fetching comments on a specific post (Facebook or Instagram)
- `types/content-hub-analytics.types.ts` -- Core types: `ContentHubAnalytics`, `ContentHubAnalyticsHistory`, `PlatformType`, `HistoryType`, pagination, feed card data, and utility functions (grade scoring, sentiment display, number formatting)
- `types/content-hub-filter.types.ts` -- Filter state types for the content hub
- `types/facebook-analytics-types.ts` -- Facebook-specific analytics types

## Usage

Accessed from the brand dashboard. The content hub fetches analytics for all published posts, displays them in a filterable feed, and allows drilling into individual posts for detailed metrics, AI analysis, engagement timelines, and comment threads.
