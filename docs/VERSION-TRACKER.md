# Version Tracker

Detects new deployments and prompts users to reload, ensuring they always run the latest version of Aisha.

## How It Works

### Build Time

Each `next build` generates a unique UUID in `next.config.ts`. This ID serves two purposes:

1. **Next.js BUILD_ID** - used for asset paths (`/_next/static/<BUILD_ID>/...`)
2. **Client fingerprint** - written to `lib/build-id.ts` and imported by both client and server code

The file `lib/build-id.ts` is auto-generated during build. In development, it contains `"development"` (committed default). In production builds, it gets overwritten with the real UUID.

### Runtime Detection

1. User navigates to a new page
2. Client checks if 1 hour has passed since the last version check
3. If yes, fetches `GET /api/version` (returns the server's BUILD_ID)
4. Compares server ID with the client's baked-in ID
5. If they differ, a new deployment happened while the user had a stale tab open

### Update Flow

When a version mismatch is detected:

1. A persistent toast appears: "A new version of Aisha is available" with an "Update now" button
2. If the user clicks "Update now", the app clears caches and does a hard reload
3. If the user ignores the toast and navigates via a link, the click is intercepted and replaced with a hard reload

### Cache Busting

`bustCacheAndReload()` does three things:

1. Clears Cache Storage API entries (`caches.delete()`)
2. Unregisters any service workers
3. Appends `?_v=<timestamp>` to the URL to bypass browser HTTP cache

The `?_v` param is stripped from the URL bar on mount via `history.replaceState()` so the user never sees it.

## Files

| File | Purpose |
|------|---------|
| `next.config.ts` | Generates UUID, writes `lib/build-id.ts` during build |
| `lib/build-id.ts` | Auto-generated. Exports `BUILD_ID` constant. Do not edit manually |
| `app/api/version/route.ts` | Returns `{ buildId }` with no-cache headers and IP-based rate limiting |
| `components/providers/version-provider.tsx` | Client-side detection, toast, cache busting, navigation interception |
| `app/layout.tsx` | Mounts `VersionProvider` in the provider tree |

## Rate Limiting

The `/api/version` endpoint has in-memory rate limiting:

- 10 requests per minute per IP
- Stale entries purged lazily (on next request after 1 hour)
- Returns `429 Too Many Requests` when exceeded
- Resets on deploy (in-memory, not persistent)

## Configuration

| Constant | Value | Location |
|----------|-------|----------|
| `CHECK_INTERVAL_MS` | 1 hour | `version-provider.tsx` |
| `WINDOW_MS` | 1 minute | `version/route.ts` |
| `MAX_REQUESTS` | 10 per window | `version/route.ts` |

## Development vs Production

| Behavior | Development | Production |
|----------|-------------|------------|
| `BUILD_ID` value | `"development"` | Random UUID per build |
| `lib/build-id.ts` overwritten | No | Yes |
| Version check fires | Yes (first mount) | Yes (every hour) |
| Toast appears | Never (IDs always match) | Only after a new deploy |

To test the toast locally, temporarily hardcode a different value in the API route:

```ts
// app/api/version/route.ts
return NextResponse.json({ buildId: "force-update-test" }, { ... });
```

## Docker / Deployment Flow

1. `docker build` runs `next build`
2. `next build` triggers `next.config.ts` which generates a new UUID
3. UUID is written to `lib/build-id.ts` and baked into both client bundle and server code
4. Old container is destroyed, new container starts with the new BUILD_ID
5. Users with stale tabs detect the mismatch on their next navigation (within 1 hour)
