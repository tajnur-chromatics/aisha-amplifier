# Posting Time

Provides AI-recommended optimal posting times for connected social media accounts. The API analyzes engagement patterns and returns time slots with confidence scores, which the calendar and scheduler use to suggest the best times to publish.

## Key Files

- `hooks/use-posting-time.ts` — Three React Query hooks: `useUpsertPostingTime` (ensures posting time data exists for an account), `usePostingTimes` (fetches recommendations for a specific page), and `useAllPostingTimes` (fetches recommendations across all pages).
- `services/posting-time.service.ts` — API service for upserting and fetching posting times from the `/PostingTime` endpoint.
- `types/index.ts` — TypeScript interfaces for `PostingTimeResponse` (includes dayOfWeek, hourUtc, confidence), `UpsertPostingTimeRequest`, and `GetPostingTimesParams`.
- `utils/posting-time.utils.ts` — UTC-to-local time conversion helpers: `convertUtcToLocalTime`, `isScheduledTimeMatchingRecommendation`, `isSlotRecommended`, and `getRecommendedHoursForDay`.
- `index.ts` — Barrel file re-exporting all types, hooks, services, and utils.

## Usage

Used by the calendar and scheduling features to highlight recommended time slots. The upsert must be called before fetching recommendations to ensure data is prepared.

```tsx
const { mutateAsync: upsert } = useUpsertPostingTime();
await upsert({ userPageTokenId: 29 });

const { data: times } = usePostingTimes(29, true);
```
