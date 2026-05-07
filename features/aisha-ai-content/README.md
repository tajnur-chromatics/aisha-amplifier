# Aisha AI Content

Hooks and services for managing AI-generated content items (text + media). Supports fetching, deleting, and regenerating images for content pieces.

## Key Files

### `hooks/`

- `useBentoAIContents` -- Fetch paginated list of AI content items (exports `BENTO_AI_CONTENTS_QUERY_KEY` for cache invalidation)
- `useDeleteBentoAIContent` -- Delete an AI content item
- `useRegenerateImage` -- Regenerate the image for a content item using a new prompt

### `services/`

- `aisha-ai-content.service.ts` -- API service for content CRUD and image regeneration endpoints

### `types/`

- `index.ts` -- Types for `BentoAIContent` (content ID, text, media URL, content type, sentiment, engagement score), `RegenerateImageRequest`, and `RegenerateImageResponse`

## Usage

Used by the content calendar and scheduler views to display and manage AI-generated content. Content items are created through the `aisha-scheduler` feature and consumed here for listing, deletion, and image regeneration.
