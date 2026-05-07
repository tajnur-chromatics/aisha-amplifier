# Onboarding Guide

Welcome to Aisha Amplifier Frontend. This guide will get you productive quickly.

## Table of Contents

- [Environment Setup](#environment-setup)
- [Understanding the Codebase](#understanding-the-codebase)
- [Key Patterns](#key-patterns)
- [Your First Change](#your-first-change)
- [Troubleshooting](#troubleshooting)

## Environment Setup

### Prerequisites

```bash
# Node.js 24 (required — see .node-version and .nvmrc)
node --version   # must be >= 24.0.0

# pnpm v10+ (required — npm and yarn are NOT supported)
pnpm --version   # must be >= 10.29.2

# Git
git --version
```

If missing:

- Node.js: Use [nvm](https://github.com/nvm-sh/nvm) — `nvm install 24` (the repo includes `.nvmrc`)
- pnpm: `corepack enable pnpm` (bundled with Node.js 24)

### Clone and Install

```bash
git clone <repository-url>
cd AishaAmplifierFE

# Install dependencies
pnpm install
```

### Environment Configuration

```bash
# Copy the template
cp .env.example .env.development

# Edit with your values (the defaults should work for most cases)
# NEXT_PUBLIC_API_URL=https://bento-api.chromatics.ai/api
```

See [CONFIG-FILES.md](./CONFIG-FILES.md) for details on all environment variables.

### Run Development Server

```bash
pnpm dev
```

Visit http://localhost:5173 — the app should load.

### Verify Setup

```bash
pnpm lint        # ESLint
pnpm typecheck   # TypeScript strict check
pnpm build       # Production build
```

All commands should complete without errors.

### IDE Setup (VS Code)

Recommended extensions:

1. **ESLint** — linting integration
2. **Tailwind CSS IntelliSense** — class autocomplete
3. **Pretty TypeScript Errors** — readable TS errors

Check `.vscode/settings.json` for pre-configured settings.

## Understanding the Codebase

### Project Structure at a Glance

```text
app/           → Routes and layouts ONLY (thin, delegates to features)
features/      → 36+ self-contained feature modules (this is where most code lives)
components/    → 135+ shared UI components (48+ shadcn/Radix primitives)
hooks/         → Shared React hooks (useCurrentUser, useSignalR, etc.)
context/       → Global providers (Auth, Brand, Conversations, SignalR, Onboarding)
services/      → Centralized API services (api.ts is the Axios instance)
types/         → Shared TypeScript types
constants/     → App-wide constants (auth permissions, nav paths, brand)
lib/           → Utilities (cn helper, fonts, Cloudinary config)
```

### Read These First

1. **`CLAUDE.md`** (project root) — The authoritative rules doc. Covers all conventions.
2. **`docs/ARCHITECTURE.md`** — System design, data flow, and where code goes.
3. **`docs/CONTRIBUTING.md`** — Git workflow, code standards, and review process.
4. **`docs/CONFIG-FILES.md`** — What every config file does.

### Key Concepts

**Feature Modules**: Each feature in `features/` is self-contained with its own components, hooks, services, types, and utils. This is where you'll spend most of your time.

**Data Flow**: Follows a 5-layer pattern — API Service → React Query Hook → Custom Hook (if needed) → Container → Presentation. Services make HTTP calls, query hooks manage caching, custom hooks handle business logic/transformations, containers orchestrate state, and presentation components render pure UI.

**Auth**: JWT in localStorage, auto-injected by Axios interceptor. Use `useAuth()` for auth state and `canAccess()` for RBAC.

**Real-time**: SignalR WebSocket via `useSignalr()` hook and `SignalRContext`.

### Explore Key Files

```bash
# The API client — every API call goes through this
services/api.ts

# Auth system
context/auth/auth-context.tsx
utils/auth/manage-auth-token.ts

# A typical feature module (good reference)
features/calendar/

# Shared UI components
components/ui/

# The cn() helper you'll use constantly
lib/utils.ts
```

## Key Patterns

### Creating a New Feature

```text
features/
  my-feature/
    components/          # UI components for this feature
      my-component.tsx
    hooks/               # Custom hooks
      use-my-feature.ts
    services/            # API calls (if needed)
      my-feature-service.ts
    types/               # TypeScript types
      my-feature.types.ts
    validation/          # Zod schemas (if forms)
      my-feature-schema.ts
```

### API Service

```typescript
// features/my-feature/services/my-feature-service.ts
import { api } from "@/services/api";

export const getItems = async (brandId: string) => {
  const response = await api.get(`/brands/${brandId}/items`);
  return response.data;
};
```

### React Query Hook

```typescript
// features/my-feature/hooks/use-my-feature.ts
import { useQuery } from "@tanstack/react-query";
import { getItems } from "../services/my-feature-service";

export const useMyFeature = (brandId: string) => {
  return useQuery({
    queryKey: ["my-feature", brandId],
    queryFn: () => getItems(brandId),
  });
};
```

### Component

```typescript
// features/my-feature/components/my-component.tsx
import { useMyFeature } from "../hooks/use-my-feature";
import { Skeleton } from "@/components/ui/skeleton";

interface MyComponentProps {
  brandId: string;
}

export const MyComponent = ({ brandId }: MyComponentProps) => {
  const { data, isLoading, error } = useMyFeature(brandId);

  if (isLoading) return <Skeleton className="h-40" />;
  if (error) return <p>Failed to load items</p>;

  return (
    <div data-testid="my-component">
      {data?.map((item) => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
};
```

### Wiring Into a Route

```typescript
// app/(private)/(brand)/brands/[brandId]/my-feature/page.tsx
import { MyComponent } from "@/features/my-feature/components/my-component";

interface PageProps {
  params: Promise<{ brandId: string }>;
}

export default async function MyFeaturePage({ params }: PageProps) {
  const { brandId } = await params;
  return <MyComponent brandId={brandId} />;
}
```

## Your First Change

### 1. Create a Branch

```bash
git checkout develop
git pull origin develop
git checkout -b feat/my-first-change
```

### 2. Make Your Change

Follow the patterns above. Check existing features for reference.

### 3. Run Quality Checks

```bash
pnpm lint && pnpm typecheck && pnpm test
```

All three must pass.

### 4. Commit and Push

```bash
git add <specific-files>
git commit -m "feat(my-feature): add item list component"
git push -u origin feat/my-first-change
```

### 5. Create a Pull Request

Target branch: `develop`. Fill out the PR description with summary, changes, and testing steps.

## Troubleshooting

### Port already in use

```bash
lsof -ti:5173 | xargs kill -9
```

### Build errors after pulling

```bash
pnpm install    # Install any new deps
pnpm build      # Retry
```

### Type errors in IDE but not in terminal

Restart the TypeScript server in VS Code: `Cmd+Shift+P` → "TypeScript: Restart TS Server"

### pnpm install fails

```bash
# Make sure you're on Node 24
node --version

# Clear cache and retry
pnpm store prune
pnpm install
```

### "Module not found" errors

Check your import paths. Use `@/` for anything outside the current directory. Never use `../`.

---

Welcome to the team. Read the docs, explore existing features, and ask questions early.
