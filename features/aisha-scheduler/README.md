# Aisha Scheduler

Post scheduling system with AI-powered content creation and optimal time suggestions. Handles the full lifecycle from content creation through scheduling, publishing, and deletion.

## Key Files

### `components/`

- `detail-sheet/` -- Self-sufficient post detail sheet (see [detail-sheet/README.md](components/detail-sheet/README.md))
  - Accepts a `schedulerId`, fetches its own data, renders header/media/insights/comments/footer
  - Used from Content Studio, AI Daily Plan (Dashboard & Brand Overview), and Generated Content
- `schedule-form.tsx` -- Main scheduling form with platform selection, content editing, and time picker
- `create-schedule-modal.tsx` -- Modal wrapper for creating a new scheduled post
- `schedule-results-view.tsx` -- Displays scheduling results after submission
- `platform-section.tsx` -- Platform selection UI (Facebook, Instagram)
- `tiktok-section.tsx` -- TikTok-specific scheduling section
- `account-row.tsx` -- Connected account row for platform selection
- `confidence-indicator.tsx` -- Visual indicator for AI confidence in suggested posting times

### `hooks/`

Scheduler CRUD:

- `useBentoSchedulerById` -- Fetch a single scheduler by ID (used by the detail sheet)
- `useBentoSchedulers` -- Fetch all schedulers for a brand
- `useCreateBentoScheduler` / `useUpdateBentoScheduler` / `useDeleteBentoScheduler` -- CRUD mutations

Content CRUD:
- `useCreateBentoAIContent` / `useUpdateBentoAIContent` -- Create and update AI content
- `useImproveContent` -- AI-powered content improvement

Publishing:
- `usePublishInstantly` -- Publish a post immediately
- `useDeletePublishedPost` -- Remove a published post

Schedule modal:
- `useScheduleForm` -- Form state management (React Hook Form)
- `useAiTimeOptions` -- Fetch AI-recommended posting times
- `useScheduleSubmission` -- Handle form submission logic

### `services/`

- `aisha-scheduler.service.ts` -- API service for all scheduler endpoints

### `types/`

- `index.ts` / `schedule.types.ts` -- Types for schedulers, content types (`BentoContentType`), statuses (`BentoSchedulerStatus`), and triggered-from enums

### `constants/`

- `schedule.constants.ts` -- Default values and configuration constants

### `utils/`

- `schedule.utils.ts` -- Helper functions for schedule data transformation

## Usage

The scheduler is accessed from the content calendar. Users create posts via the schedule form, optionally using AI to generate or improve content and suggest optimal posting times. Posts can be scheduled for later or published instantly to connected social accounts.
