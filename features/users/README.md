# Users

Admin-facing user management and analytics module. Provides a paginated users table, detailed user profiles with connected pages and conversations, platform-specific post browsing (Facebook/Instagram), sentiment analysis for AI-generated content, and manual post top-up triggering.

## Key Files

### Components
- `components/users-container.tsx` — Top-level container for the admin users list page.
- `components/users-table.tsx` — Paginated data table displaying all users with key metrics.
- `components/users-table-skeleton.tsx` — Loading skeleton for the users table.
- `components/user-container.tsx` — Detail view container for a single user.
- `components/user-card.tsx` — Card displaying individual user details (profile, connections, stats).
- `components/user-card-skeleton.tsx` — Loading skeleton for the user card.
- `components/ai-content-modal.tsx` — Modal for viewing AI-generated content details.
- `components/platform/facebook/` — Facebook post card, post container, and post list for browsing a user's Facebook posts.
- `components/platform/instagram/` — Instagram post card, post container, and post list for browsing a user's Instagram posts.
- `components/sentiment/` — Sentiment analysis UI: `sentiment-analysis-header.tsx`, `sentiment-details-panel.tsx`, `engagement-badge.tsx`.

### Hooks
- `hooks/use-users.ts` — `useUsers` (paginated user list), `useUser` (single user detail), `useUserGeneratedPost` (paginated AI-generated posts by platform), `useTriggerPostTopUp` (manually triggers post generation for a user).
- `hooks/use-users-infinite.ts` — Infinite scroll variant for the users list.
- `hooks/use-tenant-user.ts` — Fetches and updates tenant user data (organization-level user management).

### Types
- `types/index.ts` — Interfaces for `UserListItem`, `UserDetail`, `UserConversation`, `SocialMediaToken`, `ConnectedPage`, `AiGeneratedPost`, `SentimentAnalysis`, and pagination types.
- `types/tenant-user.ts` — Interfaces for `TenantUser` and `UpdateTenantUserRequest`.

### Utils
- `utils/sentiment-helpers.ts` — Helper functions for parsing sentiment analysis JSON, extracting engagement percentages, determining badge variants, and formatting posting times, audience info, and locations.

## Usage

Rendered in the admin dashboard to manage platform users, review their activity, and analyze AI-generated content performance.

```tsx
const { users, pagination, isLoading } = useUsers(1, 20);
const { user } = useUser(userId);
const { posts } = useUserGeneratedPost(userId, "facebook", 1, 10);
```
