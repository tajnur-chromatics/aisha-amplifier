# Brand Dashboard

Brand overview dashboard that aggregates data from multiple features into a unified view. Displays brand profile, stats, scheduled posts, AI activity, daily plans, and platform performance.

## Key Files

### `components/`

- `brand-dashboard-container.tsx` -- Main dashboard container that orchestrates all sections
- `hero-section.tsx` -- Brand hero banner with key metrics
- `brand-profile-card.tsx` -- Brand identity card with logo and description
- `stats-cards.tsx` -- Summary stat cards (posts, engagement, etc.)
- `scheduled-posts-section.tsx` -- Upcoming scheduled posts list
- `scheduled-post-card.tsx` -- Individual scheduled post preview
- `ai-daily-plan-section.tsx` -- AI-generated daily content plan
- `daily-plan-item.tsx` -- Single item in the daily plan
- `todays-plan-card.tsx` -- Today's plan summary card
- `why-plan-dialog.tsx` -- Explanation dialog for why a plan was generated
- `ai-behavior-controls.tsx` -- Toggle controls for AI automation and auto-commenting
- `recent-ai-activity.tsx` -- Recent AI-generated content activity feed
- `best-content-formats.tsx` -- Chart showing top-performing content formats
- `platform-performance.tsx` -- Per-platform performance breakdown
- `custom-chart-tooltip.tsx` -- Custom tooltip for chart components
- `overview-skeleton.tsx` -- Loading skeleton for the dashboard

### `hooks/`

- `use-brand-overview-data.tsx` -- Composite hook that aggregates data from `brand`, `brand-plan`, `aisha-scheduler`, `dashboard`, and `social-connections` features into a single `BrandOverviewData` object

### `types/`

- `index.ts` -- `BrandOverviewData` interface and related types

### `utils/`

- `index.tsx` -- Constants for content colors and platform icons

## Usage

Rendered as the main view when a user navigates to a brand. The `useBrandOverviewData` hook pulls data from multiple feature modules and the container distributes it to child components.
