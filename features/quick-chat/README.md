# Quick Chat

Lightweight AI chat sidebar accessible from the private top navigation. Quick Chat provides a fast way to ask the Aisha AI assistant questions without leaving the current page.

## Key Pieces

- `context/quick-chat-context.tsx` - Global UI state for Quick Chat (open/closed, expanded, active conversation).
- `features/quick-chat/components/quick-chat-toggle.tsx` - Floating button with gradient ring and pulse animation to open/close Quick Chat.
- `features/quick-chat/components/quick-chat-root.tsx` - Mounts `SignalRProvider`, `ConversationsProvider`, and the Quick Chat panel.
- `features/quick-chat/components/quick-chat-panel.tsx` - Main sidebar UI with glassmorphism styling, message list, input, and full-screen toggle.
- `features/quick-chat/components/quick-chat-header.tsx` - Header with Aisha AI avatar (gradient ring), brand label, and control buttons.
- `features/quick-chat/components/quick-chat-messages.tsx` - Message list with animated empty state, typing indicator, and smooth scroll-to-bottom.
- `features/quick-chat/components/quick-chat-input.tsx` - Floating input container with gradient send button.
- `features/quick-chat/components/assistant-message.tsx` - AI message bubble with avatar, brand label, markdown rendering, and content previews.
- `features/quick-chat/components/user-message.tsx` - User message bubble with refined styling.
- `features/quick-chat/components/quick-chat-history-modal.tsx` - Modal with chat history, search, and "new conversation" entry point.

## Behavior

- **Toggle**: A floating button with gradient ring border in the private header opens/closes the Quick Chat sidebar on brand routes.
- **Sidebar**: Slides in from the right with glassmorphism backdrop and gradient accent line. Can be expanded to full-screen with a smooth spring animation.
- **Header controls**:
  - Chat history dropdown with Aisha AI avatar and brand label.
  - New chat button with hover scale animation.
  - Expand button toggles between sidebar and full-screen.
  - Close button with hover destructive color transition.
- **Empty state**:
  - Animated Aisha logo with spinning conic-gradient ring.
  - Personalized greeting using the user's first name.
  - Staggered suggestion cards with icon backgrounds, descriptions, and hover lift effects.
- **Chat area**:
  - Messages enter with framer-motion spring animations.
  - AI messages include a branded avatar with gradient ring and "Aisha AI" label.
  - User messages use asymmetric bubble rounding.
  - Typing indicator with AI avatar and pulsing dots.
  - Smooth scroll-to-bottom via `scrollIntoView`.
- **Input area**:
  - Floating container with focus shadow/border animation.
  - Gradient arrow-up send button with glow effect and scale micro-animation.
  - Hint text for keyboard shortcut (Shift+Enter for new line).
- **History modal**:
  - Skeleton loading state.
  - Card-style conversation items with hover effects.
  - Empty state with icon and contextual messaging.

Quick Chat is aligned with the main Aisha AI assistant, sharing the same backend conversation API, SignalR connection model, and "Thinking Process" features. It uses a lightweight UI optimized for quick interactions while maintaining full parity on response streaming and agent progress logging.
