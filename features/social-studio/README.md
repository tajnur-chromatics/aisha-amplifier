# Social Studio

Central hub for multi-platform post management. Aggregates AI-generated posts, auto-generated posts, collected posts from connected pages, and a knowledge bank -- organized by platform (Facebook, Instagram, TikTok) with onboarding flows.

## Key Files

### Root
- `components/social-studio-container.tsx` — Top-level container that routes to the appropriate platform sub-module.

### Facebook & Instagram (`facebook-instagram/`)
- `components/facebook-instagram-container.tsx` — Main container for Facebook/Instagram post management.
- `components/onboarding-container.tsx` — Multi-step onboarding flow container.
- `components/onboarding-layout.tsx` — Layout wrapper for onboarding steps.
- `components/sidebar-navigation.tsx` — Sidebar for navigating between views.
- `components/step-indicator.tsx` — Visual step progress indicator.
- `components/views/setup-view.tsx` — Initial setup view.
- `components/views/past-posts-view.tsx` — View for past/published posts.
- `components/views/scheduled-posts-view.tsx` — View for upcoming scheduled posts.
- `components/steps/` — Individual onboarding steps: `connect-account.tsx`, `connect-page.tsx`, `collect-data.tsx`, `train-ai.tsx`, `define-audience.tsx`, `guardrails-safety.tsx`, `customize-prompts.tsx`, `configure-preferences/`.
- `components/posts/` — Post card components for Facebook and Instagram (post cards, comments dialog, empty state, video embed).
- `hooks/use-facebook-instagram-onboarding.ts` — Manages onboarding step state and navigation.
- `hooks/use-page-token-status.ts` — Checks page token validity.

### TikTok (`tiktok/`)
- `components/tiktok-container.tsx` — Main TikTok post management container.
- `components/tiktok-onboarding-container.tsx` — TikTok onboarding flow.
- `components/tiktok-sidebar-navigation.tsx` — TikTok-specific sidebar navigation.
- `components/steps/` — TikTok onboarding steps: `connect-account.tsx`, `collect-data.tsx`.
- `components/collected-post-tiktok-comments-dialog.tsx` — TikTok comments dialog.
- `components/knowledge-bank-tiktok-post-card.tsx` — TikTok post card for the knowledge bank.

### Collected Posts (`collected-posts/`)
- `components/collected-facebook-posts-container.tsx` — Container for collected Facebook posts.
- `components/collected-instagram-posts-container.tsx` — Container for collected Instagram posts.
- `components/page-selector.tsx` — Dropdown to filter by connected page.
- `hooks/use-persisted-page-selection.ts` — Persists the selected page filter.

### AI & Auto-Generated Posts
- `ai-generated-posts/components/` — Containers for AI-generated Facebook and Instagram posts.
- `auto-generated-posts/components/` — Container for auto-generated posts with platform selector and status tabs.

### Knowledge Bank (`knowledge-bank/`)
- `components/knowledge-bank-container.tsx` — Main knowledge bank container.
- `components/knowledge-bank-facebook-post-card.tsx` — Facebook post card for the knowledge bank.
- `components/knowledge-bank-instagram-post-card.tsx` — Instagram post card for the knowledge bank.
- `components/knowledge-bank-post-delete-modal.tsx` — Deletion confirmation modal.
- `components/external-link-dialog.tsx` — Dialog for viewing external post links.

## Usage

Social Studio is the primary workspace for content managers. It is accessed from the brand's main navigation and orchestrates onboarding, post browsing, and knowledge bank management.
