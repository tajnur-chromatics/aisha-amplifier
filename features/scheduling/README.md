# Scheduling

Full-featured post scheduling system supporting create, update, delete, and reschedule operations across Facebook, Instagram, and TikTok. Includes multi-platform scheduling, optimistic UI updates for drag-and-drop rescheduling, and caption editing for all post types.

## Key Files

- `hooks/use-scheduling.ts` — Core scheduling hooks:
  - `useSchedules` — Fetches scheduled posts with filters (platform, date range, publish status, generator ID).
  - `useCreateSchedule` — Creates a new scheduled post.
  - `useMultiPlatformSchedule` — Schedules a post to multiple platforms sequentially with progress callbacks.
  - `useUpdateSchedule` — Updates an existing schedule.
  - `useOptimisticReschedule` — Reschedules with optimistic UI updates and automatic rollback on failure.
  - `useDeleteSchedule` — Deletes a scheduled post.
  - `useSchedulesByPlatform`, `usePendingSchedules`, `usePublishedSchedules` — Convenience wrappers.
  - `useScheduledPostsByGenerator` — Fetches schedules filtered by a specific generator.
  - `useUpdateCustomPostCaption`, `useUpdateCustomImageCaption`, `useUpdateCustomReelCaption` — Caption editing mutations.
- `services/scheduling.service.ts` — API service for CRUD operations against `/ScheduleCustomPost` and caption update endpoints.
- `types/index.ts` — TypeScript interfaces for `Schedule`, `ScheduleListItem`, `CreateScheduleRequest`, `UpdateScheduleRequest`, `PlatformSelection`, `MultiPlatformScheduleResults`, and all caption-related types.
- `validation/index.ts` — Zod schema (`scheduleFormSchema`) with platform-post type compatibility rules (e.g., Post is Facebook-only, Image excludes TikTok) and helper functions for building API requests.

## Usage

Used by the calendar, post detail views, and scheduling dialogs throughout the app.

```tsx
const { data: schedules } = useSchedules({
  Platform: "instagram",
  WhenToPublishStart: "2025-12-08T00:00:00Z",
  WhenToPublishEnd: "2025-12-14T23:59:59Z",
});

const createMutation = useCreateSchedule();
await createMutation.mutateAsync({
  whenToPublish: "2025-12-10T15:30:00Z",
  platformToPublish: "instagram",
  typeOfPost: "Image",
  customImageGeneratorId: 121,
  userPageTokenId: 10,
});
```
