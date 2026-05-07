# Post-Connect Dialog Flow

When a user connects a social media account (Facebook, Instagram, or TikTok) to a brand, a success dialog appears immediately. The dialog tells the user to go to Brand DNA and retrain the brand using the newly connected account's content. This document explains exactly how that works, end to end.

---

## What the user sees

1. User clicks **Connect** on an account in Brand Settings or Global Social Connections settings.
2. The connection saves on the backend.
3. A dialog pops up saying something like **"@myaccount is connected"** with a "Go to Brand DNA" button.
4. Clicking that button takes the user to Brand DNA, already on the **Collected Posts** tab, filtered to the right platform and account.

---

## The two places this can happen

### 1. Brand Settings — Step 2 (Pages)
**File:** `features/brand-settings/components/steps/pages.tsx`

This is where a user connects accounts directly to a specific brand they are currently editing.

### 2. Global Social Connections Settings
**Files:**
- `features/social-connections/components/facebook-accounts.tsx`
- `features/social-connections/instagram/components/instagram-accounts.tsx`
- `features/social-connections/components/tiktok-account.tsx`

This is the global settings area where accounts are managed across all brands.

---

## How the dialog is triggered

### Step 1 — User clicks Connect

Each platform has its own connect handler that calls a mutation (API request):

| Platform | Handler | Mutation |
|---|---|---|
| Facebook | `handleConnectPage` | `connectPageToBrand.mutateAsync` |
| Instagram | `handleConnectIg` | `connectInstagram.mutateAsync` |
| TikTok | `handleConnectTiktok` | `connectTiktok.mutateAsync` |

The handler `await`s the mutation. The dialog does NOT open until the backend responds with success. No fake delays, no optimistic updates.

### Step 2 — Look up `userPageTokenId`

After the backend confirms the connection, we need one piece of data to make the redirect work correctly: `userPageTokenId`.

This is a numeric ID the backend assigns to the connected account within a brand. Without it, we can still redirect to Brand DNA, but we land on the general platform tab instead of the exact account's collection view.

**Why can't we get it from the connect response?**

The connect API responses (`/InstagramDirect/instagram/connect`, `/tiktok/connect`) don't include `userPageTokenId` in their response body. So we do a second fetch immediately after connect.

**Which endpoint do we use?**

```
GET /SocialMedia/GetConnectedPages?userSocialTokenId={id}
```

This returns all pages/accounts connected under a specific social token. It works for ALL platforms — Facebook, Instagram Direct, and TikTok. The result includes `userPageTokenId` for each entry.

```ts
// In pages.tsx — shared helper used by both IG and TikTok handlers
const resolvePageTokenId = async (userSocialTokenId: number, loginMethod: "instagram" | "tiktok") => {
  const pages = await queryClient.fetchQuery({
    queryKey: ["connected-pages-by-token", userSocialTokenId],
    queryFn: () => getConnectedPagesByToken(userSocialTokenId),
    staleTime: 0,  // force a fresh network request, don't use cache
  });
  return pages.find((p) => p.loginMethod === loginMethod)?.userPageTokenId ?? null;
};
```

> **Why `staleTime: 0`?** React Query caches results. `staleTime: 0` tells it "this data is immediately stale — always refetch from the network." We need this because the account was just connected, so any cached data is definitely outdated.

If the fetch fails for any reason, we fall back to `null` — the dialog still opens, just without a `pageTokenId` in the redirect URL.

### Step 3 — Open the dialog

Once we have (or have tried to get) `userPageTokenId`, we set local state to open the dialog:

```ts
setConnectedDialog({
  open: true,
  platform: "instagram",       // "facebook" | "instagram" | "tiktok"
  userPageTokenId: 74,         // number, or null if lookup failed
  pageName: "@myaccount",      // shown in the dialog title
});
```

The `PageConnectedDialog` component (`features/social-connections/components/page-connected-dialog.tsx`) is always rendered in the page, just hidden. Setting `open: true` makes it appear.

---

## What the dialog shows

```
┌─────────────────────────────────────┐
│         [Instagram icon]            │
│           ✨ Connected              │
│                                     │
│    @myaccount is connected          │
│                                     │
│  Go to Brand DNA to collect posts   │
│  from this account and retrain your │
│  brand to incorporate its style.    │
│                                     │
│  [  Go to Brand DNA  ]              │
│  [    Maybe later    ]              │
└─────────────────────────────────────┘
```

The body text is platform-aware:
- **Instagram** — "...collect posts from this account..."
- **Facebook** — "...collect posts from this page..."
- **TikTok** — "...collect videos from this account..."

---

## What happens when "Go to Brand DNA" is clicked

The handler builds a URL with query params and navigates:

```ts
const handleGoToBrandDna = () => {
  const params = new URLSearchParams({
    tab: "collected-posts",
    platform: platform,        // e.g. "instagram"
  });

  if (userPageTokenId) {
    params.set("pageTokenId", String(userPageTokenId));  // e.g. "74"
  }

  router.push(`/brands/${brandId}/brand-dna?${params.toString()}`);
  onOpenChange(false);  // close the dialog
};
```

**With `pageTokenId`:**
```
/brands/86/brand-dna?tab=collected-posts&platform=instagram&pageTokenId=74
```
→ Opens the **PagePostCollectionView** — a dedicated UI to select which posts to use for brand training.

**Without `pageTokenId`** (fallback when lookup failed):
```
/brands/86/brand-dna?tab=collected-posts&platform=instagram
```
→ Opens Collected Posts tab with the correct platform pre-selected.

---

## How Brand DNA handles the URL

**File:** `features/product-studio/components/collected-posts-tab.tsx`

The URL parameters drive the UI state:

```ts
const pageTokenParam = searchParams.get("pageTokenId");
const platformParam  = searchParams.get("platform");

const urlPageTokenId = pageTokenParam ? Number(pageTokenParam) : null;
const urlPlatform    = isValidPagePlatform(platformParam) ? platformParam : null;

// perPageMode = true means show the post selection view
const perPageMode = urlPageTokenId !== null && urlPlatform !== null;
```

| URL has `pageTokenId`? | URL has `platform`? | Result |
|---|---|---|
| Yes | Yes | `perPageMode = true` → shows `PagePostCollectionView` |
| No | Yes | `perPageMode = false` → shows normal Collected Posts with correct platform tab |
| No | No | Shows default (Facebook tab) |

### URL stays in sync

Platform tabs are synced bidirectionally with the URL:

- **URL → State:** When the URL changes (e.g. after a redirect), a `useEffect` updates `selectedPlatform` to match.
- **State → URL:** When the user clicks a platform tab, `selectPlatform()` updates both the state AND the URL via `router.replace`.

This means if you reload the page, the correct platform tab is still selected.

---

## Full flow diagram

```
User clicks Connect button
         │
         ▼
mutateAsync({ userSocialTokenId, brandId })
         │
    [API call to backend]
         │
         ▼ success
         │
         ├─ Facebook ─────────────────────────────────────────────────────┐
         │   resolveAndOpenDialog()                                        │
         │   fetches /brands/{brandId}/connected-pages                    │
         │   finds entry by pageId                                         │
         │   always sets connectedDialog (with or without userPageTokenId) │
         │                                                                 │
         ├─ Instagram / TikTok ────────────────────────────────────────────┤
         │   resolvePageTokenId(userSocialTokenId, loginMethod)            │
         │   fetches /SocialMedia/GetConnectedPages?userSocialTokenId=...  │
         │   finds entry by loginMethod                                    │
         │   setConnectedDialog({ open: true, userPageTokenId, pageName }) │
         │                                                                 │
         ▼─────────────────────────────────────────────────────────────────┘
         │
connectedDialog state = { open: true, platform, userPageTokenId, pageName }
         │
         ▼
<PageConnectedDialog /> renders (was already in the DOM, just hidden)
         │
User clicks "Go to Brand DNA"
         │
         ▼
Build URL:
  /brands/{brandId}/brand-dna
  ?tab=collected-posts
  &platform={platform}
  [&pageTokenId={userPageTokenId}]   ← only if not null
         │
         ▼
router.push(url)
         │
         ▼
CollectedPostsTab reads URL params
         │
         ├─ pageTokenId present ──► <PagePostCollectionView>
         │                           Select posts → train brand
         │
         └─ no pageTokenId ────────► Normal collected posts view
                                     selectedPlatform synced from URL param
```

---

## Key files

| File | Role |
|---|---|
| `features/brand-settings/components/steps/pages.tsx` | Brand Settings connect handlers + dialog state |
| `features/social-connections/components/facebook-accounts.tsx` | Global Settings - Facebook flow |
| `features/social-connections/instagram/components/instagram-accounts.tsx` | Global Settings - Instagram flow |
| `features/social-connections/components/tiktok-account.tsx` | Global Settings - TikTok flow |
| `features/social-connections/components/page-connected-dialog.tsx` | The dialog UI component |
| `features/product-studio/components/collected-posts-tab.tsx` | Brand DNA tab — reads URL params, decides which view to show |
| `features/product-studio/components/page-post-collection-view.tsx` | The post selection UI shown when pageTokenId is present |
| `features/social-connections/facebook/services/facebook-pages.service.ts` | `getConnectedPages(userSocialTokenId)` — the key fetch used to get userPageTokenId |

---

## Common questions

**Q: Why do we need two API calls? Can't the connect response just include `userPageTokenId`?**

The connect endpoints (`/InstagramDirect/instagram/connect`, `/tiktok/connect`) don't return `userPageTokenId` in their response. The ID is assigned by the backend and lives in the connected pages data. A second fetch is the only client-side way to get it. The fetch is fast (it hits a cached-friendly endpoint) and only happens once per connect action.

**Q: What if the second fetch fails?**

The dialog still opens. The redirect URL just won't have `pageTokenId`. The user lands on the Collected Posts tab with the correct platform selected, which is still useful — just not the deep-linked per-account view.

**Q: Why does Facebook use a different endpoint than Instagram/TikTok for the lookup?**

Facebook uses `/brands/{brandId}/connected-pages` (brand-scoped). Instagram Direct and TikTok use `/SocialMedia/GetConnectedPages?userSocialTokenId=...` (token-scoped). The brand-scoped endpoint doesn't reliably return Instagram Direct or TikTok entries, so we use the token-scoped one for those platforms.

**Q: What is `userPageTokenId` vs `userSocialTokenId`?**

- `userSocialTokenId` — the ID of the social account/login (e.g. "the Facebook account this user logged in with"). One per OAuth login.
- `userPageTokenId` — the ID of a specific page or account connected to a specific brand. One per page-brand relationship. This is what the Brand DNA API uses to know which account's posts to show.
