# Architecture Documentation

This document explains the architectural patterns and design decisions used in Aisha Amplifier.

## Table of Contents

- [Architecture Philosophy](#architecture-philosophy)
- [Project Structure](#project-structure)
- [Feature Organization](#feature-organization)
- [Data Flow Pattern](#data-flow-pattern)
- [State Management Strategy](#state-management-strategy)
- [Authentication & Authorization](#authentication--authorization)
- [Real-time Communication](#real-time-communication)
- [Type Strategy](#type-strategy)
- [Error Handling](#error-handling)
- [Testing Strategy](#testing-strategy)
- [Decision Trees](#decision-trees)

## Architecture Philosophy

Aisha Amplifier follows a feature-based architecture with clear separation of concerns. This approach provides:

- **Maintainability**: Each feature is self-contained with its own components, hooks, services, and types
- **Testability**: Features can be tested in isolation
- **Scalability**: New features follow the same predictable pattern
- **Developer Experience**: Clear conventions reduce decision fatigue

## Project Structure

All source code lives at the project root. The `@/` path alias maps to `./` (project root).

```
app/                         # Next.js App Router — routes and layouts ONLY (thin, no business logic)
├── (public)/                #   Landing, about, contact, legal pages
├── (auth)/                  #   Login, signup, verify-email, verify-otp, password reset
├── (onboarding)/            #   Multi-step onboarding flow
├── (private)/               #   Protected routes (requires auth)
│   ├── (brand)/             #     Brand-specific features (calendar, content, AI, social, etc.)
│   └── (admin)/             #     Admin dashboard and management
├── api/                     #   Next.js API routes (e.g., Cloudinary upload signing)
├── connect-facebook/        #   Facebook OAuth callback
└── social/tiktok/           #   TikTok OAuth callback
features/                    # 36+ feature modules, each with components/hooks/services/types
components/                  # 135+ shared UI components (48+ shadcn/Radix primitives)
hooks/                       # Shared React hooks (useCurrentUser, useSignalR, useMediaQuery, etc.)
context/                     # Providers (Auth, Brand, Conversations, Onboarding, SignalR)
services/                    # Centralized API services (api.ts, signalr-service.ts, etc.)
types/                       # Shared TypeScript types (auth, persona, campaign, notification, etc.)
constants/                   # App-wide constants (auth/permissions, navigation/paths, brand)
lib/                         # Utilities (cn helper, fonts, Cloudinary config)
utils/                       # Auth utilities (manage-auth-token, policy evaluation)
assets/                      # Images, logos, icons
```

### Route Groups

Next.js App Router uses route groups `(groupName)` to organize without affecting URL paths:

- `(public)` — No auth required: landing, about, contact, FAQ, legal pages
- `(auth)` — Auth flows: login, signup, verify-email, verify-otp, forgot-password, password-reset
- `(onboarding)` — Multi-step brand onboarding
- `(private)` — Authenticated routes, further split into:
  - `(brand)` — Brand-scoped features under `/brands/[brandId]/...`
  - `(admin)` — Admin panel

### Feature Modules

The `features/` directory contains 36+ self-contained modules:

| Category | Features |
|----------|----------|
| **AI & Content** | `aisha-ai-content`, `ai-generated-posts`, `content-assistant`, `content-hub`, `setting-ai-assistant`, `ai-assistant-settings` |
| **Social & Publishing** | `social`, `social-connections`, `social-studio`, `aisha-scheduler`, `scheduling`, `calendar`, `posting-time` |
| **Brand Management** | `brand`, `brand-management`, `brand-settings`, `brand-dashboard`, `brand-plan` |
| **Engagement** | `engagement-center`, `user-comments`, `notifications` |
| **Auth & Users** | `auth`, `onboarding`, `profile`, `invitation`, `users` |
| **Admin** | `admin`, `admin-dashboard-new`, `dashboard` |
| **Other** | `image-editor`, `page-preference`, `home`, `about`, `contact` |

## Feature Organization

Each feature follows a consistent internal structure:

```
features/
  calendar/
    components/              # Feature-specific UI components
      calendar-view.tsx
      event-card.tsx
    hooks/                   # Custom hooks for this feature
      use-calendar.ts
      use-calendar-events.ts
    services/                # Feature-specific API calls
      calendar-service.ts
    types/                   # TypeScript definitions
      calendar.types.ts
    utils/                   # Feature-specific utilities
      date-helpers.ts
    validation/              # Zod schemas for forms
      event-schema.ts
```

### Placement Rules

```
Feature-specific code           → features/<name>/
Shared across 2+ features       → promote to root components/, hooks/, services/, types/
Route pages/layouts             → app/ (thin wrappers delegating to feature components)
```

## The 5-Layer Pattern

Every feature follows a 5-layer data flow. Each layer has a single responsibility and communicates only with adjacent layers.

```
API Service → React Query Hook → Custom Hook → Container → Presentation
```

### Layer 1: API Service

**Responsibility**: Thin wrappers around API calls. No business logic.

**Location**: `services/` or `features/<name>/services/`

```typescript
// features/calendar/services/calendar-service.ts
import { api } from "@/services/api";

export const getCalendarEvents = async (brandId: string, month: string) => {
  const response = await api.get(`/brands/${brandId}/calendar`, {
    params: { month },
  });
  return response.data;
};

export const schedulePost = async (brandId: string, data: SchedulePostInput) => {
  const response = await api.post(`/brands/${brandId}/schedule`, data);
  return response.data;
};
```

**Rules**:
- Always use `import { api } from "@/services/api"` — never create new Axios instances
- Return raw API response data directly
- No business logic or transformations in services

### Layer 2: React Query Hook

**Responsibility**: Data fetching, caching, loading states, mutations, and cache invalidation.

**Location**: `features/<name>/hooks/use-<name>-query.ts`

```typescript
// features/calendar/hooks/use-calendar-events-query.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCalendarEvents, schedulePost } from "../services/calendar-service";

export const useCalendarEventsQuery = (brandId: string, month: string) => {
  return useQuery({
    queryKey: ["calendar-events", brandId, month],
    queryFn: () => getCalendarEvents(brandId, month),
  });
};

export const useSchedulePostMutation = (brandId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SchedulePostInput) => schedulePost(brandId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar-events", brandId] });
    },
  });
};
```

**Rules**:
- No business logic or data transformations
- Only handles React Query concerns (keys, caching, invalidation)

### Layer 3: Custom Hook (if needed)

**Responsibility**: Business logic, data transformations, derived state, and orchestrating multiple query hooks.

**Location**: `features/<name>/hooks/use-<name>.ts`

```typescript
// features/calendar/hooks/use-calendar.ts
import { useCalendarEventsQuery } from "./use-calendar-events-query";

export const useCalendar = (brandId: string, month: string) => {
  const { data, isLoading, error } = useCalendarEventsQuery(brandId, month);

  // Business logic: group events by date
  const eventsByDate = data?.reduce((acc, event) => {
    const date = new Date(event.scheduledAt).toDateString();
    acc[date] = [...(acc[date] || []), event];
    return acc;
  }, {} as Record<string, CalendarEvent[]>) ?? {};

  // Derived state
  const totalScheduled = data?.filter(e => e.status === "scheduled").length ?? 0;
  const totalPublished = data?.filter(e => e.status === "published").length ?? 0;

  return {
    eventsByDate,
    totalScheduled,
    totalPublished,
    isLoading,
    error,
  };
};
```

**Rules**:
- Compose React Query hooks
- Apply business logic and data transformations
- Compute derived state
- No UI rendering — this layer is pure logic
- **Skip this layer** if there's no transformation needed (simple pass-through)

### Layer 4: Container Component

**Responsibility**: State management, side effects, event handlers, and orchestrating hooks. Passes data and callbacks down to presentation components.

**Location**: `features/<name>/components/<name>-container.tsx`

```typescript
// features/calendar/components/calendar-container.tsx
import { useState } from "react";
import { useCalendar } from "../hooks/use-calendar";
import { useSchedulePostMutation } from "../hooks/use-calendar-events-query";
import { CalendarPresentation } from "./calendar-presentation";
import { Skeleton } from "@/components/ui/skeleton";

interface CalendarContainerProps {
  brandId: string;
}

export const CalendarContainer = ({ brandId }: CalendarContainerProps) => {
  const [month, setMonth] = useState(getCurrentMonth());
  const { eventsByDate, totalScheduled, isLoading, error } = useCalendar(brandId, month);
  const scheduleMutation = useSchedulePostMutation(brandId);

  const handleSchedule = async (data: SchedulePostInput) => {
    await scheduleMutation.mutateAsync(data);
    toast.success("Post scheduled");
  };

  const handleMonthChange = (newMonth: string) => {
    setMonth(newMonth);
  };

  if (isLoading) return <Skeleton className="h-96" />;
  if (error) return <ErrorDisplay message="Failed to load calendar" />;

  return (
    <CalendarPresentation
      eventsByDate={eventsByDate}
      totalScheduled={totalScheduled}
      month={month}
      onMonthChange={handleMonthChange}
      onSchedule={handleSchedule}
      isScheduling={scheduleMutation.isPending}
    />
  );
};
```

**Rules**:
- Manages local UI state (modals, toggles, current selection)
- Handles user interactions and side effects
- Orchestrates multiple hooks
- Handles loading/error/empty states
- Passes all data and callbacks as props to presentation

### Layer 5: Presentation Component

**Responsibility**: Pure UI rendering. Receives all data and callbacks via props. No business logic.

**Location**: `features/<name>/components/<name>-presentation.tsx`

```typescript
// features/calendar/components/calendar-presentation.tsx
import { Button } from "@/components/ui/button";
import { CalendarEvent } from "../types/calendar.types";

interface CalendarPresentationProps {
  eventsByDate: Record<string, CalendarEvent[]>;
  totalScheduled: number;
  month: string;
  onMonthChange: (month: string) => void;
  onSchedule: (data: SchedulePostInput) => void;
  isScheduling: boolean;
}

export const CalendarPresentation = ({
  eventsByDate,
  totalScheduled,
  month,
  onMonthChange,
  onSchedule,
  isScheduling,
}: CalendarPresentationProps) => {
  return (
    <div data-testid="calendar-view">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Calendar</h1>
        <p className="text-muted-foreground">{totalScheduled} scheduled</p>
      </header>

      {Object.entries(eventsByDate).map(([date, events]) => (
        <div key={date} className="mb-4">
          <h3 className="text-sm font-medium text-muted-foreground">{date}</h3>
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ))}

      <Button
        onClick={() => onSchedule(defaultScheduleData)}
        disabled={isScheduling}
        data-testid="schedule-button"
      >
        {isScheduling ? "Scheduling..." : "Schedule Post"}
      </Button>
    </div>
  );
};
```

**Rules**:
- Receive ALL data and callbacks via props
- No hooks except UI-only hooks (`useRef` for DOM, etc.)
- No business logic or state management
- Focus on rendering, accessibility, and user experience

### When to Skip Layers

Not every feature needs all 5 layers. Use your judgment:

- **No custom hook needed?** Container can consume React Query hooks directly.
- **Simple UI with no state?** A single component can act as both container and presentation.
- **No API calls?** Skip the service and query hook layers.

The 5-layer pattern is a target, not a tax. Use all 5 layers for complex features; collapse layers for simple ones.
```

## State Management Strategy

| What | How | Where |
|------|-----|-------|
| Server/API data | TanStack React Query v5 | Feature hooks |
| Form state | React Hook Form + Zod | Feature components |
| Auth state | React Context | `context/auth/auth-context.tsx` |
| Brand state | React Context | `context/brand-context.tsx` |
| Conversations | React Context | `context/conversations-context.tsx` |
| Real-time (WS) | React Context + SignalR | `context/signalr-context.tsx` |
| Quick Chat UI state | React Context | `context/quick-chat-context.tsx` |
| Onboarding flow | React Context | `context/onboarding-context.tsx` |
| Local UI state | `useState` / `useReducer` | Components |

**Rules**:
- Never use `useState` for API data — always React Query
- React Query cache is cleared on login/logout to prevent stale data across sessions
- Context providers are composed at the app layout level

## Authentication & Authorization

### Token Management

JWT-based authentication with tokens stored in `localStorage`:

- **Storage key**: `BENTO_AUTH_TOKEN`
- **Token utility**: `ManageAuthToken` class at `utils/auth/manage-auth-token.ts`
- **JWT payload**: `nameid`, `unique_name`, `role` (User/Admin), `tenantId`, `exp`

### Auth Flow

```
Login → Store JWT → Fetch current user via API → Set auth context
                                                       │
                                              If API fails, decode user from JWT as fallback
```

### Authorization (RBAC)

Policy-based access control via `canAccess(action, resource)`:

- **Roles**: defined in `constants/auth/roles.ts`
- **Actions**: defined in `constants/auth/actions.ts`
- **Permissions**: mapped in `constants/auth/permissions.ts`
- **Policy evaluation**: `utils/auth/policy.ts`

### API Client Auth

The centralized Axios instance (`services/api.ts`) automatically:
1. Injects `Authorization: Bearer <token>` header on every request
2. Checks offline status before requests (shows toast if offline)
3. Handles network errors in response interceptor

## Real-time Communication

Aisha Amplifier uses **Microsoft SignalR** for WebSocket-based real-time features:

- **Service**: `services/signalr-service.ts` — manages the low-level SignalR connection
- **Context**: `context/signalr-context.tsx` — provides centralized state (messages, streaming, progress) to the app
- **Hook**: `hooks/use-signalr.ts` — consumer hook for custom component logic

**Real-time Capabilities:**
- **AI Response Streaming**: Word-by-word text updates for a smooth user experience
- **Agent Thinking Process**: Granular, real-time logging of AI internal steps (searching, tool use)
- **Content Readiness**: Push notifications when image/video generation is fully complete
- **Live Notifications**: Immediate updates for comments, tags, and system events

## Type Strategy

### When to Create Global Types

Move types to `/types/` only when:
- Used in 3+ features
- Part of API contracts shared across features
- Core domain models (AuthUser, Persona, Campaign, Notification, etc.)

### Current Global Types

| File | Purpose |
|------|---------|
| `types/auth/` | AuthUser, AuthState, JWT types |
| `types/persona.ts` | Brand persona definitions |
| `types/campaign.ts` | Campaign types |
| `types/notification.ts` | Notification types |
| `types/aisha-chat.ts` | AI conversation types |
| `types/published-post-log.ts` | Publishing log types |
| `types/video.ts` | Video content types |

### Naming Conventions

```typescript
// Domain models: PascalCase
interface Brand { }
interface ScheduledPost { }

// API responses: Suffix with Response
interface CalendarEventsResponse { }

// Form data: Suffix with Input or FormData
interface SchedulePostInput { }

// Component props: Suffix with Props
interface CalendarViewProps { }
```

## Error Handling

### Pattern

1. **API errors** — handled by Axios interceptors (network errors, offline status)
2. **Query errors** — surfaced via React Query's `error` state
3. **UI error states** — every component handles loading, error, and empty states
4. **Toast notifications** — via `sonner` for user-facing messages
5. **Error boundaries** — for unexpected crashes
6. **Monitoring** — Sentry captures unhandled errors automatically

### In Components

```typescript
const { data, isLoading, error } = useCalendarEvents(brandId, month);

if (isLoading) return <Skeleton />;
if (error) return <ErrorDisplay message="Failed to load events" />;
if (!data?.length) return <EmptyState />;
```

### In Mutations

```typescript
const mutation = useSchedulePost(brandId);

const handleSubmit = async (data: SchedulePostInput) => {
  try {
    await mutation.mutateAsync(data);
    toast.success("Post scheduled successfully");
  } catch {
    toast.error("Failed to schedule post");
  }
};
```

## Testing Strategy

### Tools

- **Unit tests**: Vitest + React Testing Library
- **E2E tests**: Playwright
- **Test files**: Co-located next to source — `ComponentName.test.tsx`

### What to Test

| Layer | What to Test | Example |
|-------|-------------|---------|
| Services | API calls with mocked axios | Correct endpoint, correct params |
| Hooks | Business logic, transformations | Data shape, derived state |
| Components | User-visible behavior | Renders content, handles interactions |
| E2E | Critical user flows | Login → create brand → schedule post |

### Conventions

- Target `data-testid` attributes — never query by CSS class or DOM structure
- Test behavior, not implementation details
- Use `screen.getByTestId("calendar-view")`, not `container.querySelector(".calendar")`

## Decision Trees

### Where should this type go?

```
Is it used in 3+ features?
├─ Yes → /types/
└─ No → features/[feature]/types/
```

### Should this be a shared component?

```
Is it used in 2+ features?
├─ Yes → Is it a base UI primitive?
│   ├─ Yes → components/ui/
│   └─ No → components/
└─ No → features/[feature]/components/
```

### Where should this API call go?

```
Is it used by multiple features?
├─ Yes → services/
└─ No → features/[feature]/services/
```

### Where should this hook go?

```
Is it used by multiple features?
├─ Yes → hooks/
└─ No → features/[feature]/hooks/
```

---

This architecture ensures consistency, maintainability, and scalability across the entire Aisha Amplifier application.
