# Brand Analytics Feature

Dashboard for social media performance analytics across all connected platforms (Facebook, Instagram, TikTok).

## Structure

```
features/brand-analytics/
  components/
    containers/
      brand-analytics-container.tsx   # Main orchestrator - view switching, controls
    sections/
      all-brands-table-section.tsx    # Sortable brand comparison table
      content-stats-section.tsx       # Pie charts (pipeline, type) + bar chart (activity)
      engagement-trend-section.tsx    # Period-over-period metrics, peak/low days
      health-score-section.tsx        # SVG gauge + sub-score badges
      overview-stats-section.tsx      # Hero + secondary stat cards
      platform-breakdown-section.tsx  # Per-platform cards with sparklines
      top-posts-section.tsx           # Ranked post grid with thumbnails
      trend-charts-section.tsx        # Engagement/Reach/Follower area charts
    ui/
      analytics-skeleton.tsx          # Loading skeleton
      brand-selector.tsx              # All Brands / brand picker toggle
      chart-tooltip.tsx               # Shared Recharts tooltip + style constant
      health-score-gauge.tsx          # Animated SVG donut gauge
      info-popover.tsx                # Hover/click info icon (accessible)
      metric-change-badge.tsx         # Colored +/-% badge
      period-selector.tsx             # 7D/30D/90D/12M/All toggle
  hooks/
    use-brand-analytics.ts            # Single brand query (React Query)
    use-all-brands-analytics.ts       # All brands query (React Query)
  services/
    brand-analytics.service.ts        # API calls via centralized axios
  types/
    brand-analytics.types.ts          # All TypeScript interfaces
```

## Two Views

1. **All Brands** (no brand selected) - Overview stats, content pipeline, brand comparison table
2. **Single Brand** (brand selected) - 4 tabs: Overview, Platforms, Content, Top Posts

## API

- `GET /BrandAnalytics/{brandId}?Period=30d` - single brand
- `GET /BrandAnalytics/all?Period=30d` - all brands aggregate

Periods: `7d`, `30d`, `90d`, `12m`, `all`. Default: `30d`. See [docs/BRAND-ANALYTICS.md](/docs/BRAND-ANALYTICS.md) for full response schema.

## Key Patterns

- All dates from the API go through `parseBackendTimestamp()` from `@/utils/date`
- Large numbers formatted with `formatCompactNumber()` from `@/utils/format`
- Chart tooltips use shared `ChartTooltip` component or `TOOLTIP_CONTENT_STYLE` constant
- `InfoPopover` provides contextual help on every metric - hover and click supported
- Top post #1 gets a gold highlight ring + "Top Post" badge; zero-engagement posts are muted
- Health sub-scores show colored badges (Excellent/Good/Fair/Needs Work)
- 5-minute React Query staleTime on both endpoints
