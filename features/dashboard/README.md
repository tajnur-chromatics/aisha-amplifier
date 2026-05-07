# Dashboard

Main dashboard providing an overview of account activity, brand health, pending decisions, AI activity, and automation controls. Displays summary statistics, brand activity cards, and actionable items requiring user attention.

## Key Files

- `components/dashboard-stats-v2.tsx` -- Summary stats: active brands, scheduled content, action items, time saved
- `components/pending-decisions-section.tsx` -- Section listing items needing user action (guardrail blocks, approval pending, publish failures, critical comments)
- `components/pending-decision-card.tsx` -- Individual pending decision card
- `components/pending-decision-brands-modal.tsx` -- Modal showing brands associated with a pending decision type
- `components/brand-activity-section.tsx` -- Section displaying per-brand activity summaries
- `components/brand-activity-card.tsx` -- Individual brand activity card with status indicators
- `components/aisha-activity-section.tsx` -- AI activity section (latest, recent, upcoming)
- `components/ai-daily-plan-section.tsx` -- AI-generated daily posting plan display
- `components/activity-list-item.tsx` -- Single activity list item renderer
- `components/shuffle-cards.tsx` -- Animated card stack display component
- `hooks/use-dashboard-summary.ts` -- Query hook for `/Dashboard/summary` endpoint
- `hooks/use-dashboard-brands.ts` -- Query hook for brand summaries with status counts
- `hooks/use-pending-decisions.ts` -- Query hook for pending decision items
- `hooks/use-latest-ai-activity.ts` -- Query hook for latest AI activity feed
- `hooks/use-recent-ai-activity.ts` -- Query hook for recent AI activity
- `hooks/use-upcoming-ai-activity.ts` -- Query hook for upcoming scheduled AI actions
- `hooks/use-post-planning.ts` -- Query hook for AI daily post planning data
- `hooks/use-automation-status.ts` -- Query hook for checking automation status across pages
- `hooks/use-toggle-automation.ts` -- Mutation hooks for pausing/resuming all automation (per page, brand, or account)
- `hooks/use-toggle-auto-commenting.ts` -- Mutation hook for toggling auto-commenting on/off
- `types/index.ts` -- Type definitions: `DashboardSummary`, `DashboardActivity`, `PendingDecision`, `BrandSummaryItem`, `AutomationStatusResponse`, `ToggleAutomationRequest`, and related enums (`ActivityType`, `ActivityCategory`, `EntityType`, `ActivitySeverity`, `ActivityStatus`)

## Usage

Rendered as the main authenticated landing page. Provides a high-level view of all brands and their statuses, surfaces items requiring attention, shows AI activity timelines, and allows toggling automation settings directly from the dashboard.
