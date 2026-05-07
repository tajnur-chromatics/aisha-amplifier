# AI Generated Posts

Manages AI-generated social media posts across platforms. Provides CRUD operations, publishing, comment management, and platform-specific post cards.

## Key Files

### `components/`

- `ai-generated-posts-list.tsx` -- Paginated list of AI-generated posts
- `ai-generated-facebook-post-card.tsx` -- Facebook post preview card
- `ai-generated-instagram-post-card.tsx` -- Instagram post preview card
- `post-status-badge.tsx` -- Status indicator (Draft, Scheduled, Published, Failed, Cancelled)
- `facebook-comments-dialog.tsx` -- View/manage Facebook post comments
- `instagram-comments-dialog.tsx` -- View/manage Instagram post comments
- `tiktok-comments-dialog.tsx` -- View/manage TikTok post comments
- `comment-reply-input.tsx` -- Reply input for post comments
- `delete-comment-dialog.tsx` -- Confirmation dialog for comment deletion

### `hooks/`

- `useAiGeneratedPosts` -- Fetch paginated list of posts with filters (platform, date range, status)
- `useAiGeneratedPostsInfinite` -- Infinite scroll variant for post listing
- `useAiGeneratedPost` -- Fetch a single post by ID
- `useUpdateAiGeneratedPost` -- Update post content, schedule, or moderation status
- `useDeleteAiGeneratedPost` -- Delete a post
- `usePublishNowAiGeneratedPost` -- Immediately publish a post

### `services/`

- `ai-generated-posts.service.ts` -- API service for all AI generated post endpoints

### `types/`

- `index.ts` -- Types for `AiGeneratedPost`, `SentimentAnalysis`, pagination, and enums for `PostStatus`, `ModerationStatus`, and `Platform`

## Usage

Used in the calendar and content management views. Posts are fetched with platform/date filters, displayed in platform-specific cards, and can be edited, scheduled, published, or deleted through the provided hooks.
