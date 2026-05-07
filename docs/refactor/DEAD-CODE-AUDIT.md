# Dead Code Audit Report

**Audit Date:** April 13, 2026  
**Auditor:** AI Code Analysis  
**Scope:** Complete codebase scan for dead/unused/deprecated code

---

## Executive Summary

This audit identified **multiple categories of dead code** across the AishaAmplifierFE codebase, including:
- Deprecated components still in the codebase
- Stub/incomplete admin pages
- Orphaned routes with no actual pages
- Legacy admin analytics routes superseded by new implementation
- Feature modules with no route access

**Impact:** These dead files increase bundle size, create confusion for developers, and may cause maintenance overhead.

---

## 1. Deprecated Calendar Modal Components 🔴 HIGH PRIORITY

### Files to Delete:
```
app/(private)/(brand)/brands/[brandId]/calendar/components/modal/
├── comment-item-deprecated.tsx (369 lines)
├── comments-section-deprecated.tsx (202 lines)
├── post-insights-tab-deprecated.tsx (180 lines)
├── post-media-preview-deprecated.tsx (130 lines)
└── unified-post-modal-deprecated.tsx (463 lines)
```

**Total:** 1,344 lines of dead code

### Analysis:
- These files have "deprecated" suffix indicating they've been replaced
- Only imported by each other (circular dependency within deprecated set)
- **NOT imported by any active/production code**
- Safe to delete immediately

### Action:
```bash
rm -rf app/\(private\)/\(brand\)/brands/\[brandId\]/calendar/components/modal/*deprecated*.tsx
```

---

## 2. Stub Admin Pages 🟡 MEDIUM PRIORITY

### User Engagement Page
**File:** `features/admin-dashboard-new/components/containers/user-engagement-container.tsx`

**Issue:** 
- Only renders header + placeholder text "Contents are on the way..."
- No actual implementation
- Wastes API call (`useUserEngagement`)

**Code:**
```tsx
<h1 className="text-lg italic text-green-500">
  Contents are on the way...
</h1>
```

**Route:** `/admin/user-engagement` (accessible but empty)

### Troubleshoot Page  
**File:** `features/admin-dashboard-new/components/containers/troubleshoot-container.tsx`

**Issue:**
- Only renders header + placeholder text "Contents are on the way..."
- No actual implementation
- Wastes API call (`useErrorTroubleshooting`)

**Route:** `/admin/troubleshoot` (accessible but empty)

### Recommended Actions:

**Option A: Remove routes entirely**
- Delete pages and containers
- Remove from navigation paths

**Option B: Mark as coming soon**
```typescript
// In constants/navigation/paths.ts
userEngagement: {
  path: "/admin/user-engagement",
  title: "User Engagement",
  comingSoon: true,  // Add this
  // ...
}
```

---

## 3. Orphaned Routes (No Page Files) 🟡 MEDIUM PRIORITY

### Routes Defined but Missing Pages:

| Route | Path | Status |
|-------|------|--------|
| `customPostGenerator` | `/custom-post-generator` | ❌ No page file |
| `imageGenerator` | `/image-generator` | ❌ No page file |
| `reelGenerator` | `/reel-generator` | ❌ No page file |
| `socialStudio` | `/social-studio` | ❌ No page file |

### Analysis:
- These routes are defined in `constants/navigation/paths.ts`
- All have `showInSidebar: false` and `showInCommandPalette: false`
- **No corresponding page.tsx files exist**
- Cannot be accessed by users
- Likely superseded by new Content Studio workflow

### Related Feature Modules (Also Dead):
```
features/social/custom-post-generator/
features/social/image-generator/
features/social/reel-generator/
```

**Note:** These feature modules ARE used by `schedule-preview-form.tsx` for publishing, so they're not completely dead.

### Recommended Actions:

**Option A: Remove orphaned route definitions**
```typescript
// Delete from constants/navigation/paths.ts
customPostGenerator: {...},
imageGenerator: {...},
reelGenerator: {...},
socialStudio: {...},
```

**Option B: Create redirect pages**
```typescript
// app/(private)/(brand)/custom-post-generator/page.tsx
import { redirect } from "next/navigation";

export default function CustomPostGeneratorRedirect() {
  redirect("/brands/[brandId]/content-studio");
}
```

---

## 4. Legacy Admin Analytics Routes 🟡 MEDIUM PRIORITY

### Routes Marked as "Legacy":
```typescript
// In constants/navigation/paths.ts (line 453)
// Legacy routes - hidden from sidebar but accessible via command palette
```

| Route | Path | Usage |
|-------|------|-------|
| `usageAnalytics` | `/admin/usage-analytics` | ⚠️ Stub implementation |
| `contentInsights` | `/admin/content-insights` | ⚠️ Stub implementation |
| `contentQuality` | `/admin/content-quality` | ⚠️ Stub implementation |
| `userEngagement` | `/admin/user-engagement` | ❌ Empty (see section 2) |
| `conversations` | `/admin/conversations` | ✅ Has implementation |
| `publishedContent` | `/admin/published-content` | ✅ Has implementation |
| `troubleshoot` | `/admin/troubleshoot` | ❌ Empty (see section 2) |

### Analysis:
- `/admin/analytics` is the **new unified analytics dashboard**
- Legacy routes are hidden from sidebar (`showInSidebar: false`)
- Still accessible via command palette
- Most have minimal/stub implementations
- **Should be deprecated and removed**

### Recommended Actions:

1. **Consolidate into `/admin/analytics`**
   - Move all metrics to unified dashboard
   - Remove legacy routes

2. **Add deprecation notices**
   ```typescript
   // Show banner on legacy pages
   <Alert variant="warning">
     This page is deprecated. Please use the new Analytics dashboard.
   </Alert>
   ```

3. **Set up redirects**
   ```typescript
   // Redirect legacy routes to /admin/analytics
   redirect("/admin/analytics");
   ```

---

## 5. AI-Assisted Drafts Route 🟢 LOW PRIORITY

### Route: `/ai-assisted-drafts`

**Status:**
- ✅ Has page file: `app/(private)/(brand)/ai-assisted-drafts/page.tsx`
- ⚠️ Referenced from dashboard quick action
- ❓ **No feature module found** (only renders empty container?)

### Investigation Needed:
```bash
# Check if this route has actual implementation
cat app/\(private\)/\(brand\)/ai-assisted-drafts/page.tsx
```

**If empty:** Consider removing or marking as "coming soon"

---

## 6. Test Cards Page 🟢 LOW PRIORITY (Development Only)

### Route: `/test-cards`

**File:** `app/test-cards/page.tsx` (371 lines)

**Purpose:**
- Educational tool demonstrating localStorage sync patterns
- Shows broken vs fixed implementations
- **Not a production feature**

### Recommendation:
- Keep for developer onboarding
- Add middleware to restrict to development only:

```typescript
// middleware.ts
if (pathname === '/test-cards' && process.env.NODE_ENV === 'production') {
  return NextResponse.redirect(new URL('/404', request.url));
}
```

---

## 7. Unused Imports & Dead Code Patterns 🟡 MEDIUM PRIORITY

### TODO Comments Found:
```
app/(private)/(brand)/brands/[brandId]/content-studio/edit/page.tsx:249
// TODO: Call API to regenerate image
```

**Action:** Either implement or remove TODO

### Commented-Out Code:
```typescript
// constants/navigation/paths.ts (lines 86-95)
// users: {
//   path: "/users",
//   title: "Users",
//   // ...
// },
```

**Action:** Remove if not planned for future use

---

## Summary Table

| Category | Files | Lines | Priority | Action |
|----------|-------|-------|----------|--------|
| Deprecated Calendar Modals | 5 | 1,344 | 🔴 HIGH | Delete immediately |
| Stub Admin Pages | 2 | ~60 | 🟡 MEDIUM | Implement or remove |
| Orphaned Routes | 4 | N/A | 🟡 MEDIUM | Remove or redirect |
| Legacy Admin Routes | 5 | Varies | 🟡 MEDIUM | Consolidate & deprecate |
| AI-Assisted Drafts | 1 | ? | 🟢 LOW | Investigate |
| Test Cards | 1 | 371 | 🟢 LOW | Keep (dev only) |
| TODOs/Comments | 2+ | - | 🟡 MEDIUM | Clean up |

---

## Recommended Cleanup Plan

### Phase 1: Safe Deletions (Immediate)
```bash
# Delete deprecated calendar modals
rm app/\(private\)/\(brand\)/brands/\[brandId\]/calendar/components/modal/*deprecated*.tsx

# Remove commented-out route definitions
# Edit constants/navigation/paths.ts - remove lines 86-95
```

### Phase 2: Route Cleanup (Next Sprint)
1. Remove orphaned route definitions from `paths.ts`
2. Add redirects for legacy admin routes → `/admin/analytics`
3. Implement or remove stub pages (user-engagement, troubleshoot)

### Phase 3: Code Quality (Ongoing)
1. Address all TODO comments
2. Remove unused imports
3. Add ESLint rules to prevent dead code accumulation

---

## Impact Assessment

### Bundle Size Reduction:
- **Deprecated modals:** ~40KB (1,344 lines)
- **Stub containers:** ~5KB
- **Total estimated savings:** ~45-50KB

### Developer Experience:
- Reduces confusion about which components to use
- Cleaner codebase for onboarding
- Faster IDE performance (fewer files to index)

### Maintenance:
- Fewer files to maintain
- Reduced risk of importing deprecated code
- Clearer architecture

---

## Next Steps

1. **Review this audit** with team leads
2. **Approve deletions** for Phase 1 items
3. **Create tickets** for Phase 2 & 3
4. **Establish policy** to prevent future dead code:
   - Require justification for `*-deprecated.tsx` files
   - Add CI check for unused exports
   - Regular dead code audits (quarterly)

---

*This audit was performed on April 13, 2026. Dead code status may change as the codebase evolves.*
