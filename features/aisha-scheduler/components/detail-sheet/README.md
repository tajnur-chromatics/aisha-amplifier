# Scheduler Detail Sheet

Self-sufficient, portable detail sheet for viewing and acting on a scheduled/published post. Accepts a `schedulerId`, fetches its own data, and renders the full post detail UI.

## Architecture

```
scheduler-detail-sheet.tsx   Main component — data fetching, state, composition, banner logic
├── detail-sheet-header.tsx  Avatar, platform badge, status label, dropdown (Edit/Delete), close
├── detail-sheet-media.tsx   Caption (expandable) + image/video preview
├── detail-sheet-insights.tsx  Scheduled time, sentiment, AI confidence, emotion, score
├── detail-sheet-comments.tsx  Comments list (self-fetching via useCommentsByPost)
└── detail-sheet-footer.tsx  Action buttons: Approve, Cancel, Reschedule, Publish, Delete
```

## Props

```ts
interface SchedulerDetailSheetProps {
  schedulerId: number | null;      // ID to fetch — primary input
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleteSuccess?: () => void;    // Called after delete — parent can refresh list
  onPostEdit?: (post) => void;     // Called when "Edit" is clicked in the dropdown
  initialData?: BentoScheduler;    // Skip loading flicker when data is already available
  activityType?: number | null;    // From Daily Plan — drives the contextual banner
}
```

## Data Flow

```
SchedulerDetailSheet receives schedulerId
  → useBentoSchedulerById(schedulerId) fetches from GET /BentoScheduler/{id}
    → initialData provides instant display when opened from Content Studio grid
    → React Query auto-refreshes after mutations (reschedule, status change)
    → 400 "No Data Found" is caught → returns null → shows "Post not found" state
```

## Where it's used

| Consumer | How it opens | activityType? | initialData? |
|----------|-------------|:---:|:---:|
| Content Studio page | Click a post card in the grid | No | Yes |
| Content Studio page | `?details=144` query param | No | If in grid |
| Brand Overview → AI Daily Plan | Click "View"/"Review" button | Yes | No |
| Main Dashboard → AI Daily Plan | Click "View"/"Review" button | Yes | No |
| Aisha AI → Generated Content | Click a generated post | No | Yes |
| Scheduled Post Card (Brand Overview) | Click the card | No | Yes |

## Contextual Banners

When a post needs attention, a colored alert banner appears below the header. Two data sources, checked in priority order:

1. **`activityType`** (from AI Daily Plan) — more specific, knows the _reason_:
   - `3` (PostGuardrailBlocked) → Red: "Flagged by safety guardrails"
   - `4` (PostApprovalPending) → Amber: "Pending your approval"
   - `6` (PostPublishFailed) → Red: "Failed to publish"

2. **`BentoSchedulerStatus`** (from the API) — fallback when no activity context:
   - `Blocked (4)` → Red: same as guardrail blocked
   - `Failed (5)` → Red: same as publish failed

Normal posts (Draft, Scheduled, Published) show no banner.

## Loading States

- **With `initialData`**: Sheet renders immediately, React Query refreshes in the background.
- **Without `initialData`**: Sheet shows `DetailSheetSkeleton` — mirrors the real layout with animated pulse placeholders. Close button remains functional.
- **Post not found (400)**: Shows "Post not found" message with a close button. No retries.

## Defensive Coding

All property access is null-safe. The backend can return `content: null`, `platform: null`, `whenToPublish: null`, etc. Every field uses optional chaining (`?.`) or nullish coalescing (`??`) with sensible defaults.
