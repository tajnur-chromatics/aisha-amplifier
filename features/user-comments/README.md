# User Comments

Fetches and manages social media comments on published posts. Supports paginated comment retrieval by post ID and marking critical comments as reviewed with optimistic UI updates.

## Key Files

- `hooks/use-user-comments.ts` — React Query hook that fetches paginated comments for a given `aiGeneratedPostId` or `customGeneratorPublishSchedulerId`. Provides pagination controls (`handlePageChange`, `handlePageSizeChange`, `loadMore`) and a `hasMore` flag.
- `hooks/use-mark-comment-reviewed.ts` — Mutation hook for toggling `isReviewedCritical` on a comment. Uses optimistic updates to instantly reflect the change in the UI, with automatic rollback on failure.
- `services/user-comments.service.ts` — API service for fetching comments from `/UserCommentOnSocial` (with pagination header parsing) and marking comments as reviewed via PUT.
- `types/index.ts` — TypeScript interfaces for `UserCommentOnSocial` (includes comment text, sentiment, AI-generated reply, critical flags), `UserCommentsParams`, `PaginationInfo`, `PaginatedUserCommentsResponse`, and `GeneratorIds`.

## Usage

Used in post detail views and comment management panels to display and moderate user engagement on published social media posts.

```tsx
const { comments, isLoading, loadMore, hasMore } = useUserComments({
  aiGeneratedPostId: 456,
});

const markReviewed = useMarkCommentReviewed();
markReviewed.mutate({ commentId: 123, isReviewedCritical: true });
```
