# Cross-Tab Logout Sync

When a user logs out in one browser tab, every other open tab of Aisha Amplifier in the same browser must also log out. This prevents stale sessions, ghost API traffic, and the security risk of an authenticated UI lingering after sign-out.

## Mechanism

`AuthProvider` ([context/auth/auth-context.tsx](../context/auth/auth-context.tsx)) installs two listeners on mount:

1. **`BroadcastChannel("bento-auth")`** - the primary signal. The originating tab posts `{ type: "logout" }` from inside `logout()`.
2. **`storage` event** - a fallback. Fires in *other* tabs when `BENTO_AUTH_TOKEN` is removed from `localStorage`. Covers paths that bypass the channel: devtools clearing storage, native browser clearing, or older browsers without `BroadcastChannel`.

Both listeners call the same `handleRemoteLogout()` which:

1. Removes the token via `ManageAuthToken.removeToken()`
2. Clears React Query cache
3. Clears `sessionStorage`
4. Resets auth state
5. `window.location.assign("/login")` - hard reload guarantees teardown of in-memory state (SignalR connections, subscriptions, etc.)

## Loop Prevention

Only the originator broadcasts. `handleRemoteLogout()` does not re-post to the channel. Browsers do not fire the `storage` event in the originating tab, so removing the token in tab A never triggers tab A's own listener.

## Triggers

| Trigger | Path |
| ------- | ---- |
| User clicks "Sign out" | `logout()` posts to channel - other tabs react. |
| API 401 | `auth:unauthorized` event -> `logout()` -> channel post -> other tabs react. |
| Devtools / external storage clear | `storage` event in other tabs -> `handleRemoteLogout()`. |

## SSR Safety

The effect short-circuits on `typeof window === "undefined"`, and the `BroadcastChannel` constructor is feature-detected before use.

## Diagram

```text
Tab A: logout()                      Tab B (and N): listeners
       │                                   │
       ├── postMessage({type:"logout"})───►│  BroadcastChannel.onmessage
       ├── ManageAuthToken.removeToken()──►│  storage event (fallback)
       ├── queryClient.clear()             │
       ├── sessionStorage.clear()          ▼
       └── setState(loggedOut)        handleRemoteLogout()
                                           ├── removeToken / clear caches
                                           └── window.location.assign("/login")
```

## Verification

1. Open `/dashboard` in two tabs of the same browser.
2. Click "Sign out" in tab A - tab B should hard-reload to `/login`.
3. In a third tab open via the same login, run `localStorage.removeItem("BENTO_AUTH_TOKEN")` in devtools - the *other* tabs should redirect to `/login`.
4. Trigger a 401 in any tab (e.g. corrupt the token, then make a request) - all tabs should redirect.

## Key Files

| File | Purpose |
| ---- | ------- |
| [context/auth/auth-context.tsx](../context/auth/auth-context.tsx) | `AuthProvider` with channel + storage listeners and `handleRemoteLogout()`. |
| [utils/auth/manage-auth-token.ts](../utils/auth/manage-auth-token.ts) | Token storage; removal triggers the cross-tab `storage` event. |
| [services/api.ts](../services/api.ts) | Dispatches `auth:unauthorized` on 401, which feeds into `logout()`. |
