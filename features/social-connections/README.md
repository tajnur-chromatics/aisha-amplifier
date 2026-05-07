# Social Connections

Manages OAuth authentication and page/account connections for Facebook, Instagram, and TikTok. Handles the full lifecycle from initial authorization through page selection to connection status monitoring and token expiry.

## Key Files

### Top-level Components
- `components/platform-grid.tsx` — Grid displaying all available social platforms with connection status indicators.
- `components/accounts-manager.tsx` — Manages connected social accounts.
- `components/facebook-accounts.tsx` — Facebook-specific account management UI.
- `components/tiktok-account.tsx` — TikTok-specific account management UI.

### Facebook (`facebook/`)
- `components/facebook-account-selector.tsx` — Account selection during OAuth flow.
- `components/facebook-pages-modal.tsx` — Modal for selecting which Facebook pages to connect.
- `components/facebook-prerequisites-modal.tsx` — Pre-auth checklist modal.
- `hooks/use-facebook-auth.ts` — Initiates Facebook OAuth flow.
- `hooks/use-facebook-callback.ts` — Handles OAuth callback processing.
- `hooks/use-facebook-pages.ts` — Fetches available Facebook pages.
- `hooks/use-connected-pages.ts`, `hooks/use-all-connected-pages.ts` — Fetches connected pages.
- `hooks/use-connect-page.ts`, `hooks/use-connect-page-to-brand.ts` — Mutations to connect a page.
- `hooks/use-connection-status.ts` — Checks current Facebook connection status.
- `hooks/use-expiry-status.ts` — Monitors token expiry.
- `hooks/use-social-media-toggle.ts` — Toggles page active/inactive status.
- `hooks/use-user-social-tokens.ts` — Fetches user's social media tokens.
- `services/facebook-auth.service.ts` — Facebook OAuth API calls.
- `services/facebook-pages.service.ts` — Facebook pages API calls.
- `services/social-media-toggle.service.ts` — Toggle page status API calls.
- `types/index.ts` — Facebook-specific TypeScript interfaces.

### TikTok (`tiktok/`)
- `components/disconnect-tiktok-container.tsx`, `components/disconnect-tiktok-presentation.tsx` — TikTok disconnect UI.
- `components/reconnect-tiktok-container.tsx` — TikTok reconnect UI.
- `hooks/use-tiktok-auth.ts` — Initiates TikTok OAuth flow.
- `hooks/use-tiktok-callback.ts` — Handles TikTok OAuth callback.
- `hooks/use-tiktok-connection-status.ts` — Checks TikTok connection status.
- `hooks/use-tiktok-disconnect.ts` — Disconnects TikTok account.
- `hooks/use-tiktok-expiry-status.ts` — Monitors TikTok token expiry.
- `hooks/use-tiktok-onboarding.ts` — TikTok onboarding flow logic.
- `services/tiktok-auth.service.ts` — TikTok OAuth API calls.
- `types/index.ts` — TikTok-specific TypeScript interfaces.

### Shared Hooks
- `hooks/use-social-studio-connection.ts` — Determines navigation routes based on Facebook connection status.

## Usage

Used in social studio onboarding, settings, and anywhere platform connection status is needed.

```tsx
const { isConnected, platformUserId } = useSocialStudioConnection();
const { data: pages } = useConnectedPages(brandId);
```
