# CLAUDE.md - Agent Rules for Aisha Amplifier FE

## Project Overview

Aisha Amplifier is an AI-powered social media management platform built with Next.js 15. Users create brands, generate content with AI, schedule posts, publish to social platforms (Facebook, Instagram, TikTok), and track engagement - all from one interface.

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19, TypeScript 5, strict mode)
- **Styling:** Tailwind CSS v4, shadcn/ui, Radix UI, Framer Motion, Magic UI, tw-animate-css
- **State/Data:** TanStack React Query v5, React Context
- **Forms:** React Hook Form + Zod validation
- **HTTP Client:** Axios (centralized instance at `@/services/api.ts`)
- **Real-time:** Microsoft SignalR (WebSocket)
- **Media:** Cloudinary (image upload/optimization), Konva/react-konva (image editor)
- **Testing:** Vitest + React Testing Library (unit), Playwright (e2e)
- **Monitoring:** Sentry
- **Package Manager:** pnpm (v10) - never use npm or yarn

## Project Structure

All source code lives at the project root. The `@/` path alias maps to `./` (project root).

```
app/                         # Next.js App Router - routes and layouts ONLY (thin, no business logic)
├── (public)/                #   Landing, about, contact, legal pages
├── (auth)/                  #   Login, signup, verify, password reset
├── (onboarding)/            #   Multi-step onboarding flow
└── (private)/               #   Protected routes (requires auth)
    ├── (brand)/             #     Brand-specific features (calendar, content, AI, etc.)
    └── (admin)/             #     Admin dashboard and management
features/                    # 36+ feature modules, each with components/hooks/services/types
components/                  # 135+ shared UI components (48 shadcn/Radix primitives)
hooks/                       # Shared React hooks
context/                     # Providers (Auth, Brand, Conversations, SignalR, Offline, Theme)
services/                    # 34+ API service modules
types/                       # Shared TypeScript types
constants/                   # App-wide constants
lib/                         # Utilities (cn helper, fonts, Cloudinary config)
assets/                      # Images, logos, icons
```

### Where code goes

- **Feature-specific code** → `features/<name>/` (components, hooks, services, types, utils)
- **Shared across 2+ features** → promote to `components/`, `hooks/`, `services/`, `types/`
- **Route pages/layouts** → `app/` (keep them thin - delegate to feature components)
- **Before creating a new service or component, check if one already exists.** This is a large codebase. Read first.

## Commands

```bash
pnpm dev              # Dev server on port 5173 (Turbopack)
pnpm build            # Production build
pnpm lint             # ESLint
pnpm typecheck        # TypeScript type checking (tsc --noEmit)
pnpm test             # Vitest unit tests
pnpm test:coverage    # Unit tests with coverage
pnpm test:e2e         # Playwright e2e tests
```

## Workflow

1. Read the codebase and understand the problem before writing any code.
2. Write a plan to `tasks/todo.md` with checkable todo items.
3. **Stop and wait for my approval before writing any code.**
4. Work through todo items one at a time, checking them off as you go.
5. After each task, give a one-line summary of what changed.
6. After all tasks are done, add a review section to `tasks/todo.md` summarizing changes.

## Documentation - Keep It Updated

After completing any task that changes architecture, adds features, or modifies patterns:

1. **Feature README** - Update the `README.md` in the affected `features/<name>/` directory. If it doesn't exist, create one.
2. **Architecture docs** - If you introduce a new pattern or change data flow, update `docs/ARCHITECTURE.md`.
3. **Config docs** - If you add/change config files or environment variables, update `docs/CONFIG-FILES.md`.
4. **Backend enums** - If new backend enums are referenced, update `docs/BACKEND-ENUMS.md`.

All docs live in `docs/`. Each feature has its own `README.md` inside `features/<name>/`.

## Validation - Run After Every Change

After every meaningful code change, run these in order:

```bash
pnpm lint
pnpm typecheck
pnpm test
```

Fix any errors before moving on. Do not leave broken code behind.

## Code Style

- **Never use em dashes.** Always use a regular hyphen/dash (`-`) instead.

### Imports

- **Absolute imports (`@/`)** for anything going up directories (`../`) - this makes the source location explicit.
- **Relative imports (`./`)** only for same-directory siblings and children.
- `import { Button } from "@/components/ui/button"` - correct (external)
- `import { ScheduleForm } from "./schedule-form"` - correct (sibling in same dir)
- `import { useScheduleForm } from "@/features/aisha-scheduler/hooks/use-schedule-form"` - correct (going up from components/ to hooks/)
- `import { Button } from "../../components/ui/button"` - never do this (use `@/` instead)

### TypeScript

- Strict mode is on. No `any` unless absolutely unavoidable (and if you must, add a `// TODO: type this properly` comment).
- Define interfaces/types for all props, API responses, and state shapes.
- Prefer `interface` for object shapes, `type` for unions/intersections.

### Components

- Functional components only. No class components.
- Named exports for components. Default export only for Next.js `page.tsx` and `layout.tsx` files.
- Keep components focused - if it exceeds ~150 lines, break it up.
- Always add `data-testid` attributes to interactive elements and key structural elements. Use kebab-case: `data-testid="persona-card"`, `data-testid="submit-button"`.

### Comments

- **Do not comment obvious code.** No `// set loading to true` above `setLoading(true)`.
- **Do comment:** non-obvious business logic, workarounds, "why" behind decisions, TODOs, and anything a developer would need context to understand 6 months from now.

### State & Data Fetching

- Server state (API data) → TanStack React Query. No local useState for API data.
- Form state → React Hook Form + Zod schemas.
- Shared client state → React Context (Auth, Brand, Conversations, SignalR, Offline, Theme).
- Local UI state (toggles, modals) → useState/useReducer.

### API Services

- All API calls go through service files in `services/` or `features/<name>/services/`.
- **Always use the centralized Axios instance** from `@/services/api.ts` (`import { api } from "@/services/api"`). Never create new Axios instances - auth (JWT Bearer), interceptors, and offline handling are already configured there.
- Never call APIs directly from components - always go through a service function.
- **Check existing service modules first.** There are 34+ already. Don't duplicate.

### Styling

- Tailwind utility classes. No inline styles. No CSS modules.
- Use `cn()` helper from `@/lib/utils` (clsx + tailwind-merge) for conditional classes.
- shadcn/ui components as the base - customize via Tailwind, don't fork the component.
- Use Framer Motion or Magic UI for animations - no custom CSS animations.

### Error Handling

- Always handle loading, error, and empty states in UI components.
- Use error boundaries for unexpected crashes.
- Toast notifications via sonner for user-facing errors/success messages.
- Sentry captures unhandled errors automatically - don't suppress errors silently.

### Testing

- Unit tests: Vitest + React Testing Library. Test behavior, not implementation.
- Target `data-testid` attributes in tests - never query by CSS class or DOM structure.
- E2E tests: Playwright for critical user flows.
- Test files co-located next to the source: `ComponentName.test.tsx`.

## Principles

1. **Simplicity over cleverness.** Every change should be as small and focused as possible. No refactoring sprees.
2. **Feature isolation.** Don't create cross-feature dependencies. If features need to talk, use shared services or context.
3. **Type safety is non-negotiable.** If TypeScript complains, fix the types - don't suppress the error.
4. **No dead code.** If you remove a feature or replace something, delete the old code.
5. **Read before you write.** Understand existing patterns in the codebase and follow them. Consistency beats personal preference.
