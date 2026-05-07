# Content Assistant

AI-powered chat interface for generating, previewing, publishing, and scheduling social media content. Users interact with an AI assistant through conversations, preview generated posts with platform-specific renderings, and publish or schedule directly to Facebook and Instagram.

## Key Files

- `components/content-assistant-container.tsx` -- Top-level container wrapping the assistant layout
- `components/content-assistant-presentation.tsx` -- Main presentation layout for the assistant
- `components/conversation-container.tsx` -- Manages a single conversation thread
- `components/conversation-presentation.tsx` -- Renders conversation messages
- `components/conversation-input.tsx` -- User input area for sending messages to the AI
- `components/conversation-sidebar.tsx` -- Sidebar listing past conversations
- `components/chat-layout-wrapper.tsx` -- Layout wrapper for the chat interface
- `components/message-container.tsx` -- Message display container with collapsible "Thinking Process" history (persisted via `agentSteps` property)
- `components/agent-progress-card.tsx` -- Floating real-time progress card showing active AI processing stages via SignalR `agentProgress` events
- `components/ai-response-presentation.tsx` -- Renders AI-generated content responses
- `components/initial-screen.tsx` -- Landing screen shown before any conversation starts
- `components/facebook-post-preview.tsx` -- Facebook post preview card
- `components/instagram-preview.tsx` -- Instagram image post preview card
- `components/instagram-reel-preview.tsx` -- Instagram reel preview card
- `components/preview-card-header.tsx` -- Shared header for preview cards
- `components/publish-dialog.tsx` -- General publish confirmation dialog
- `components/publish-facebook-post-dialog.tsx` -- Facebook post publishing dialog
- `components/publish-instagram-image-dialog.tsx` -- Instagram image publishing dialog
- `components/publish-instagram-reel-dialog.tsx` -- Instagram reel publishing dialog
- `components/schedule-facebook-post-dialog.tsx` -- Facebook post scheduling dialog
- `components/schedule-instagram-image-dialog.tsx` -- Instagram image scheduling dialog
- `components/schedule-instagram-reel-dialog.tsx` -- Instagram reel scheduling dialog
- `components/publish-history.tsx` -- Displays publish history for a content item
- `components/schedule-history.tsx` -- Displays schedule history for a content item
- `components/edit-caption-dialog.tsx` -- Dialog for editing post captions
- `components/edit-conversation-dialog.tsx` -- Dialog for renaming conversations
- `components/cancel-generation-dialog.tsx` -- Confirmation dialog for canceling AI generation
- `components/social-page-selector.tsx` -- Dropdown to select which social page to target
- `components/page-context-badge.tsx` -- Badge showing the currently selected page context
- `context/page-selector-context.tsx` -- React Context providing selected social page state across the assistant. Exposes `PageSelectorProvider` and `usePageSelector` hook
- `hooks/use-published-post-logs.ts` -- Query hook for fetching publish logs by generator ID
- `hooks/use-schedules-by-content-id.ts` -- Query hook for fetching schedules associated with a content item
- `services/published-post-log.service.ts` -- API service for fetching published post logs (`getPublishedPostLogs`)
- `data/cta-actions.ts` -- Call-to-action button definitions for content generation

## Usage

Rendered within the brand-scoped private routes. Users select a connected social page via `PageSelectorProvider`, then chat with the AI to generate posts. Generated content can be previewed in platform-specific formats and published or scheduled through dedicated dialogs. The AI's internal "Thinking Process" is captured in real-time via SignalR and persisted within each message bubble for transparency and auditability.
