# Engagement Center

Centralized comment management and automation hub. Provides a full-featured interface for viewing, filtering, replying to, and bulk-managing social media comments across Facebook, Instagram, and TikTok. Includes AI-generated reply management, sentiment analysis, interaction history, and audit trails.

## Key Files

- `components/engagement-center-container.tsx` -- Main container orchestrating the engagement center layout
- `components/comments-list/` -- Comment list with header, selection controls, loading/empty states, and individual comment items
- `components/comment-details/` -- Detail panel with tabs: AI insights, context, interaction history, and reply section
- `components/ai-reply-card/` -- AI-generated reply display with action buttons and status header
- `components/comment-audit-card/` -- Audit trail display with timeline items
- `components/post-card/` -- Platform-specific post cards (Facebook, Instagram, TikTok)
- `components/filter-section/` -- Filter controls: platform, sentiment, content type, date range, interaction type
- `components/mobile-sheets/` -- Mobile-responsive sheet variants for comment details and filters
- `components/bulk-action-bar.tsx` -- Toolbar for bulk operations on selected comments
- `components/selection-bar.tsx` -- Selection state indicator bar
- `components/reply-status-badge.tsx` -- Badge displaying reply status (not generated, AI generated, edited, published, failed, deleted)
- `components/sentiment-badge.tsx` -- Sentiment indicator badge
- `components/interaction-history-card.tsx` -- Card showing a user's interaction history with the page
- `hooks/use-comments.ts` -- Query hook for paginated comments list
- `hooks/use-comment.ts` -- Query hook for a single comment by ID
- `hooks/use-update-user-comment.ts` -- Mutation hook for updating comment data
- `hooks/use-bulk-operation.ts` -- Mutation hooks for bulk regenerate, delete replies, and mark as read
- `hooks/use-engagement-filters.ts` -- Filter state management hook
- `hooks/use-engagement-selection.ts` -- Multi-select state management for bulk actions
- `hooks/use-interaction-history.ts` -- Query hook for fetching a user's interaction history
- `hooks/use-comment-audit-hooks.ts` -- Query hooks for comment audit trail data
- `services/aisha-comment.service.ts` -- Full CRUD API: `getComments`, `getCommentById`, `createComment`, `updateComment`, `sendReply`, `updateReply`, `regenerateReply`, `markAsRead`, `markAsReviewedCritical`, bulk operations (`bulkRegenerateReplies`, `bulkDeleteReplies`, `bulkMarkAsRead`), and `getInteractionHistory`
- `types/aisha-comment-types.ts` -- Core types: `UserCommentOnSocialAPI`, `ReplyStatus`, `ReplyAuthorType`, `FilterState`, pagination types, and CRUD payloads
- `types/comment-audit-types.ts` -- Audit trail type definitions
- `utils/` -- Utility functions for audit formatting, constants, date helpers, filter logic, number formatting, pagination, platform detection, and reply card helpers

## Usage

Accessed from the brand navigation. The engagement center fetches comments for the active brand, displays them in a filterable/sortable list, and provides detailed views with AI insights. Users can reply (manually or with AI), perform bulk actions, and review audit trails for compliance tracking.
