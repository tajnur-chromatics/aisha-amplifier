# Page Preference

Manages per-page content preferences for connected social media pages. Each preference defines what type of content the AI should generate for a specific page, including language, topics, post types, target audience, daily limits, and autonomy level.

## Key Files

- `components/edit-preference-dialog.tsx` — Dialog form for editing an existing page preference (language, main content, sub-topics, post types, target audience, emoji/hashtag toggles, autonomy type). Uses React Hook Form + Zod validation.
- `hooks/use-page-preferences.ts` — Fetches paginated page preferences for a brand with page/size controls.
- `hooks/use-page-preference.ts` — Fetches a single page preference by ID.
- `hooks/use-create-page-preference.ts` — Mutation hook to create a new page preference.
- `hooks/use-update-page-preference.ts` — Mutation hook to update an existing page preference.
- `hooks/use-delete-page-preference.ts` — Mutation hook to delete a page preference.
- `services/page-preference.service.ts` — API service with full CRUD operations against the `/PagePreference` endpoint.
- `types/index.ts` — TypeScript interfaces for `PagePreference`, `CreatePagePreferenceRequest`, `UpdatePagePreferenceRequest`, and pagination types.

## Usage

Page preferences are typically configured during social studio onboarding or from the settings page. Each connected social page can have its own preference that controls AI content generation behavior.

```tsx
const { data, pagination, isLoading } = usePagePreferences(brandId);
```
