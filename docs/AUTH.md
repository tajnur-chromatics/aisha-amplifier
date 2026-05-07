# Authentication & Authorization

This document describes the authentication and authorization system used in Aisha Amplifier.

## Table of Contents

- [Overview](#overview)
- [Token Management](#token-management)
- [Auth Context](#auth-context)
- [API Client Integration](#api-client-integration)
- [Authorization (RBAC)](#authorization-rbac)
- [Auth Flow Diagrams](#auth-flow-diagrams)
- [Key Files](#key-files)

## Overview

Aisha Amplifier uses JWT-based authentication. Access tokens are stored in `localStorage` and automatically injected into API requests via the centralized Axios interceptor. Authorization is handled through a policy-based RBAC system that evaluates user roles against defined actions and resources.

## Token Management

**File:** `utils/auth/manage-auth-token.ts`

The `ManageAuthToken` class handles all token operations:

```typescript
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";

// Store a JWT after login
ManageAuthToken.storeToken(token);

// Get raw JWT string (for manual use)
ManageAuthToken.getRawToken(); // → "eyJhbGciOiJ..."

// Get token with Bearer prefix (for Authorization header)
ManageAuthToken.getToken(); // → "Bearer eyJhbGciOiJ..."

// Check if token exists and is not expired
ManageAuthToken.isTokenValid(); // → true/false

// Decode user from JWT payload
ManageAuthToken.getUser(); // → { username, role, email } | null

// Remove token (logout)
ManageAuthToken.removeToken();
```

### JWT Payload Structure

The JWT token contains these claims:

| Claim | Description | Example |
| ----- | ----------- | ------- |
| `nameid` | User ID | `"abc123"` |
| `unique_name` | Email/username | `"user@example.com"` |
| `role` | User role | `"User"` or `"Admin"` |
| `tenantId` | Tenant ID | `"tenant-456"` |
| `exp` | Expiration timestamp | `1700000000` |

### Storage

- **Key:** `BENTO_AUTH_TOKEN` in `localStorage`
- **Format:** Raw JWT string (no prefix)
- **SSR safety:** All operations check `typeof window !== "undefined"` before accessing `localStorage`

## Auth Context

**File:** `context/auth/auth-context.tsx`

The `AuthProvider` manages global authentication state and exposes it via the `useAuth()` hook.

### State

```typescript
interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthUser | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  canAccess: (action: Action, resource?: ResourceAttributes) => boolean;
  logout: () => void;
}
```

### Initialization Flow

On app mount, the auth context:

1. Checks if the JWT is valid via `ManageAuthToken.isTokenValid()`
2. If valid, fetches the current user from the API via `useCurrentUser()` (React Query)
3. If the API call fails, falls back to decoding user data from the JWT
4. If the token is invalid/missing, sets `isAuthenticated: false`

### Login

When `setUser(user)` is called with a user object:

1. Clears all React Query cache (ensures fresh data for the new session)
2. Sets `isAuthenticated: true` and stores the user

### Logout

When `logout()` is called:

1. Broadcasts `{ type: "logout" }` on `BroadcastChannel("bento-auth")` so other tabs sign out too
2. Removes the JWT from `localStorage`
3. Clears all React Query cache
4. Clears `sessionStorage`
5. Sets `isAuthenticated: false` and `user: null`

See [CROSS-TAB-LOGOUT.md](./CROSS-TAB-LOGOUT.md) for the full cross-tab sync design (BroadcastChannel + `storage` event fallback).

### Usage

```typescript
import { useAuth } from "@/context/auth/auth-context";

const MyComponent = () => {
  const { user, isAuthenticated, isLoading, canAccess, logout } = useAuth();

  if (isLoading) return <Spinner />;
  if (!isAuthenticated) return <Redirect to="/login" />;

  return <div>Welcome, {user?.username}</div>;
};
```

## API Client Integration

**File:** `services/api.ts`

The centralized Axios instance automatically handles auth:

### Request Interceptor

Every outgoing request:

1. Checks if the browser is online (shows toast if offline)
2. Retrieves the JWT via `ManageAuthToken.getToken()`
3. Attaches it as `Authorization: Bearer <token>` header

### Response Interceptor

Handles network errors with user-facing toast notifications via `sonner`.

On **401 Unauthorized** responses, the interceptor dispatches a custom DOM event:

```typescript
window.dispatchEvent(new Event("auth:unauthorized"));
```

The `AuthProvider` listens for this event and calls `logout()` automatically, ensuring the user is signed out and state is cleaned up whenever the API rejects their session.

### Important

- **Never create new Axios instances** — always use `import { api } from "@/services/api"`
- Auth headers, offline detection, and error handling are already configured

## Authorization (RBAC)

Aisha Amplifier implements role-based access control with policy evaluation.

### Components

| File | Purpose |
| ---- | ------- |
| `constants/auth/roles.ts` | Role definitions (User, Admin) |
| `constants/auth/actions.ts` | Action type definitions |
| `constants/auth/permissions.ts` | Permission mappings (role → allowed actions) |
| `utils/auth/policy.ts` | Policy evaluation function |

### Usage

```typescript
const { canAccess } = useAuth();

// Check if user can perform an action
if (canAccess("manage:brands")) {
  // Show admin controls
}

// Check with resource context
if (canAccess("edit:post", { brandId: "123" })) {
  // Show edit button
}
```

### How It Works

```
canAccess(action, resource)
       │
       ▼
evaluatePolicy(user, action, resource)
       │
       ├── Get user's role
       ├── Look up permissions for that role
       ├── Check if action is in allowed permissions
       └── Return true/false
```

## Auth Flow Diagrams

### Login Flow

```text
User enters credentials
       │
       ▼
LoginForm submits to auth service
       │
       ▼
API returns JWT token
       │
       ▼
ManageAuthToken.storeToken(token)
       │
       ▼
setUser(decodedUser)
       │
       ├── React Query cache cleared
       └── isAuthenticated = true
```

### Page Load (Returning User)

```text
App mounts
       │
       ▼
AuthProvider initializes
       │
       ▼
ManageAuthToken.isTokenValid()?
       │
       ├── No  → isAuthenticated = false → redirect to /login
       │
       └── Yes → useCurrentUser() fetches from API
                    │
                    ├── Success → user = API response
                    └── Failure → user = decoded from JWT (fallback)
```

### Logout Flow

```text
User clicks logout            API returns 401
       │                             │
       │              window.dispatchEvent("auth:unauthorized")
       │                             │
       └─────────────────────────────┘
                       │
                       ▼
                   logout()
                       │
                       ├── ManageAuthToken.removeToken()
                       ├── queryClient.clear()
                       ├── sessionStorage.clear()
                       └── isAuthenticated = false, user = null
```

## Key Files

| File | Purpose |
| ---- | ------- |
| `utils/auth/manage-auth-token.ts` | JWT storage, validation, and decoding |
| `utils/auth/policy.ts` | RBAC policy evaluation |
| `context/auth/auth-context.tsx` | Auth state provider and `useAuth()` hook |
| `services/api.ts` | Axios instance with auth interceptor |
| `hooks/use-current-user.ts` | React Query hook to fetch authenticated user |
| `constants/auth/` | Roles, actions, and permission definitions |
| `types/auth/` | AuthUser, AuthState type definitions |
| `features/auth/` | Login, signup, password reset, email/OTP verification UI |
