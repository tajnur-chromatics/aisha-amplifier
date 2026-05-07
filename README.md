# Aisha Amplifier — AI-Powered Social Media Management

Aisha Amplifier is a Next.js 15 application that helps brands create, schedule, and publish social media content using AI. It features an AI content assistant, multi-platform publishing, a visual content calendar, engagement tracking, and a full brand management system.

## Tech Stack

| Layer           | Technology                                                     |
| --------------- | -------------------------------------------------------------- |
| Framework       | Next.js 15 (App Router, React 19, TypeScript 5)                |
| Styling         | Tailwind CSS 4, shadcn/ui, Radix UI, Framer Motion, Magic UI   |
| State & Data    | TanStack React Query 5, React Context, React Hook Form, Zod    |
| Real-time       | Microsoft SignalR (WebSocket)                                  |
| API             | Axios with JWT Bearer token auth                               |
| Media           | Cloudinary (image upload & optimization), Konva (image editor) |
| Testing         | Vitest, Testing Library, Playwright                            |
| Monitoring      | Sentry                                                         |
| Package Manager | pnpm                                                           |

## Features

### Authentication & Access Control

- Email/password login with JWT authentication
- Multi-step signup with email verification and OTP
- Forgot password and password reset flows
- Role-based access control (RBAC) with policy-based permissions
- Team member invitations

### Brand Management

- Create, edit, and delete brands
- Multi-brand support with context switching
- Brand activation/deactivation
- Brand-specific knowledge base and voice settings
- Social account connection per brand (Facebook, Instagram, TikTok)

### Dashboard

- AI-driven brand activity summary
- Pending decisions queue
- Aisha AI recent activity feed
- AI daily plan preview
- Global automation control (pause/resume all)
- Key metrics overview (time saved, approvals needed, actions today)

### Content Studio

- Browse, filter, and manage scheduled and published posts
- Create and edit posts with drag-and-drop support
- Filter by platform (Facebook, Instagram, TikTok) and content type (post, image, reel)
- AI content generation and unscheduled content queue
- Caption editing and content approval workflow

### Content Calendar

- Month, week, and day views
- Drag-and-drop rescheduling
- Status tracking (Scheduled, Published, Failed)
- Platform and account filtering

### Aisha AI (Content Assistant)

- Real-time AI conversation interface via SignalR
- Message streaming with typing indicators
- Message regeneration and cancellation
- Multi-turn conversations
- AI-assisted draft review before publishing

### Image Editor

- Konva-based canvas editor
- Drawing tools, layers, shapes, and text
- Image uploads via Cloudinary

### Engagement Center

- Monitor and manage user comments and interactions
- Comment sentiment analysis
- Response templates

### Content Hub & Analytics

- Published content analytics (reach, impressions, engagements)
- Platform-specific performance metrics
- Content quality insights

### Social Media Integrations

- **Facebook & Instagram** — Connected via Meta OAuth
- **TikTok** — OAuth integration with callback handler
- Publish to multiple platforms simultaneously

### Onboarding

- 8-step guided flow: welcome, brand creation, ownership verification, platform connection, brand voice, content preferences, page selection, completion

### Admin Panel

- User management and detail views
- Platform account inspection (Facebook, Instagram per user)
- Invitation management
- Content insights, quality reports, and troubleshooting tools
- Published content monitoring and conversation logs

## Project Structure

```text
├── app/                  # Next.js App Router
│   ├── (public)/         #   Landing, about, contact, legal pages
│   ├── (auth)/           #   Login, signup, verify, password reset
│   ├── (onboarding)/     #   Multi-step onboarding flow
│   └── (private)/        #   Protected routes
│       ├── (brand)/      #     Brand-specific features (calendar, content, AI, etc.)
│       └── (admin)/      #     Admin dashboard and management
├── features/             # Feature modules (36+), each with components/hooks/services/types
├── components/           # 135+ shared UI components (48 shadcn/Radix primitives)
├── hooks/                # Shared React hooks
├── context/              # Providers (Auth, Brand, Conversations, SignalR, Offline, Theme)
├── services/             # 34+ API service modules
├── types/                # Shared TypeScript types
├── constants/            # App-wide constants
├── lib/                  # Utilities, fonts, Cloudinary config
└── assets/               # Images, logos, icons
```

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 10+

### Setup

```bash
# Clone the repository
git clone https://github.com/Chromatics-ai/AishaAmplifierFE.git
cd AishaAmplifierFE

# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env.local
# Fill in NEXT_PUBLIC_API_URL, Cloudinary credentials, etc.

# Start the dev server (Turbopack)
pnpm dev
```

The app runs at [http://localhost:5173](http://localhost:5173).

### Scripts

| Command              | Description                                        |
| -------------------- | -------------------------------------------------- |
| `pnpm dev`           | Start dev server (Turbopack)                       |
| `pnpm build`         | Production build                                   |
| `pnpm start`         | Start production server                            |
| `pnpm test`          | Run unit/integration tests                         |
| `pnpm test:coverage` | Test coverage report                               |
| `pnpm test:ui`       | Vitest UI dashboard                                |
| `pnpm test:e2e`      | Playwright E2E tests                               |
| `pnpm lint`          | ESLint                                             |
| `pnpm typecheck`     | TypeScript type checking                           |
| `pnpm format`        | Biome format + import sorting (auto-fix)           |
| `pnpm format:check`  | Biome check (no writes)                            |
| `pnpm fix-format`    | Auto-fix all formatting and lint issues            |
| `pnpm ci:check`      | Run CI checks locally against `develop`            |
| `pnpm ci:main`       | Run CI checks locally against `main`               |

## Environment Variables

| Variable                | Description           |
| ----------------------- | --------------------- |
| `NEXT_PUBLIC_API_URL`   | Backend API base URL  |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY`    | Cloudinary API key    |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

## Deployment

A `Dockerfile` and `docker-compose.yml` are included. The build outputs a standalone Next.js server optimized for containerized deployment.

## License

MIT
