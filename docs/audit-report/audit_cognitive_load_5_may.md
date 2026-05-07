# Cognitive Load Audit — Aisha Amplifier FE

**Date:** 2026-05-05
**Auditor:** Claude (Opus 4.7)
**Source article:** [How AI Changed the Economics of Writing Clean Code](https://www.freecodecamp.org/news/how-ai-changed-the-economics-of-writing-clean-code) (freeCodeCamp)

---

## 1. Article Premise

AI tools collapsed the cost of *writing* code to near-zero. The cost of *reading* code is unchanged — humans still spend ~58% of dev time on program comprehension. This asymmetry inverts the historical case against abstraction.

### Key claims

- **Comprehension debt:** AI-generated code that works but lacks clear abstractions creates invisible cognitive debt. Code metrics look fine while team understanding erodes.
- **Working memory limit:** 2-6 cognitive chunks. Design patterns act as chunking aids.
- **GitClear empirical data (post-AI):**
  - Code churn doubled
  - Copy-pasted blocks: 8.3% → 12.3%
  - Refactoring: 25% → <10%

### Recommendations

1. Embrace interfaces — boilerplate is free now.
2. Prioritize comprehensibility — "can next dev understand in 5 min?"
3. Generate first, extract abstractions deliberately once patterns stabilize.
4. Reject false economy — "it works" ≠ "it's maintainable."

---

## 2. Aisha Amplifier FE Snapshot

| Metric | Value |
|---|---:|
| Total `.ts` / `.tsx` files | 2,186 |
| LOC in `features/` | 161,104 |
| Service modules | 70 (6 root + 64 feature-scoped) |
| Shared components | 156 |
| `: any` usages | 72 |
| `TODO` / `FIXME` markers | 11 |
| Feature modules | 43 |

### Strengths

- **Strict TypeScript holding.** 72 `any` usages across 2,186 files = ~3% — well under typical drift threshold.
- **Low TODO/FIXME count (11).** Minimal explicit rot.
- **Service layer healthy.** Feature-scoped split, no obvious duplication. Centralized Axios instance enforced via `@/services/api.ts`.
- **Test discipline present.** Unit + e2e infrastructure exists (Vitest + Playwright).

---

## 3. Comprehension Debt — Red Flags

CLAUDE.md rule: **"if it exceeds ~150 lines, break it up."**

This rule is **violated at scale**. 14 files exceed 700 lines. Top 8:

| File | Lines | Likely Cause |
|---|---:|---|
| [features/product-workbench/sub-features/shared/components/workbench-asset-picker.tsx](../../features/product-workbench/sub-features/shared/components/workbench-asset-picker.tsx) | 1,556 | Asset picker with multiple modes inline |
| [features/social/customization-preference/components/customization-preference-form.tsx](../../features/social/customization-preference/components/customization-preference-form.tsx) | 1,157 | Big Zod form, many sections |
| [features/admin-dashboard-new/components/layers/analytics-presentation.tsx](../../features/admin-dashboard-new/components/layers/analytics-presentation.tsx) | 1,111 | Charts + state inline |
| [features/dashboard/components/onboarding-status-banner.tsx](../../features/dashboard/components/onboarding-status-banner.tsx) | 1,048 | Many onboarding states inline |
| [features/brand-settings/components/steps/pages.tsx](../../features/brand-settings/components/steps/pages.tsx) | 999 | Multi-step wizard step |
| [features/social/target-audience/components/target-audience-form-modal.tsx](../../features/social/target-audience/components/target-audience-form-modal.tsx) | 973 | Form modal, sectioned fields |
| [features/social/safety-guardrails/components/safety-guardrails-form.tsx](../../features/social/safety-guardrails/components/safety-guardrails-form.tsx) | 913 | Multi-section form |
| [features/content-studio/components/edit-post-modal.tsx](../../features/content-studio/components/edit-post-modal.tsx) | 866 | Modal with many edit branches |

Plus 6 more between 700-866 lines:

- [features/social/image-generator/components/custom-image-generator-form-content.tsx](../../features/social/image-generator/components/custom-image-generator-form-content.tsx) (860)
- [features/brand-setup/components/page-selection-step.tsx](../../features/brand-setup/components/page-selection-step.tsx) (860)
- [features/aisha-scheduler/components/detail-sheet/detail-sheet-insights.tsx](../../features/aisha-scheduler/components/detail-sheet/detail-sheet-insights.tsx) (777)
- [features/product-studio/components/upload-dialog.tsx](../../features/product-studio/components/upload-dialog.tsx) (776)
- [features/social/reel-generator/components/custom-reel-generator-form-content.tsx](../../features/social/reel-generator/components/custom-reel-generator-form-content.tsx) (758)
- [features/admin-dashboard-new/components/layers/dashboard-overview-presentation.tsx](../../features/admin-dashboard-new/components/layers/dashboard-overview-presentation.tsx) (755)

### Why This Matters Per The Article

Each god component forces readers to hold the entire surface in working memory at once. With limit = 2-6 chunks, a 1,556-line picker is unreadable without re-derivation. New devs (or future-you) re-parse it every time → exact comprehension debt the article warns about.

---

## 4. Documentation Drift

Spot-checked CLAUDE.md vs reality:

- CLAUDE.md says **"34+ API service modules"** — actual is **70**. Doc stale.
- CLAUDE.md says **"36+ feature modules"** — actual is **43**.

Drift is small but signals docs aren't updated alongside code. Article lens: docs are a comprehension aid; stale docs add friction.

---

## 5. Recommendations (Ranked)

### P0 — Comprehension debt payoff

1. **Decompose `workbench-asset-picker.tsx` (1,556 lines).** Extract sub-components per mode + custom hooks for state. Write plan to `tasks/todo.md` first per workflow rule. Target: parent ≤ 200 lines, no child > 300.
2. **Decompose forms ≥ 900 lines** — `customization-preference-form.tsx`, `target-audience-form-modal.tsx`, `safety-guardrails-form.tsx`. Split by Zod section + presentational sub-components. AI handles boilerplate; humans design seams.
3. **Decompose `onboarding-status-banner.tsx` (1,048 lines).** Likely state machine collapsed inline → extract status → component map.

### P1 — Prevent regression

4. **Add ESLint `max-lines` rule.**
   - `warn` at 400, `error` at 600.
   - Suppress existing offenders via `// eslint-disable` comments per file.
   - Blocks new growth without big-bang refactor.
5. **Add `max-lines-per-function`** — `warn` at 100. Same suppression pattern.

### P2 — Doc hygiene

6. **Refresh CLAUDE.md counts** — services (70), features (43).
7. **Audit `docs/ARCHITECTURE.md`** for staleness. Same lens.

### P3 — Data collection

8. **Run `madge --circular` on `features/`** — surface circular imports if any.
9. **Track LOC growth per feature monthly** — establish baseline.

---

## 6. Tradeoffs / Counter-Arguments

- **Big-bang refactor risk:** Breaking 1,556-line picker without strong tests = regression risk. Mitigation — keyboard/UX tests via Playwright before split.
- **150-line rule is aspirational.** Strict enforcement on existing files would block all feature work. P1 lint rules with suppressions are the pragmatic middle.
- **AI-aided splits create churn.** Article warns post-AI churn already 2x. Each split = ~1 risky PR. Sequence carefully, one per sprint.

---

## 7. Definition of Done

For each god-component split:

- Parent component ≤ 200 lines.
- No child > 300 lines.
- All `data-testid` preserved (CLAUDE.md rule).
- Existing Playwright e2e green.
- New unit test per extracted hook.
- Feature `README.md` updated.

---

## Summary

Codebase is healthy on type safety, service layout, test infra. Cognitive load concentrates in ~14 god components — exact failure mode the article describes. Article's prescription (extract abstractions deliberately, AI handles boilerplate) maps directly onto Aisha's situation: patterns have stabilized, now is the time to pay down comprehension debt.

**Recommended starter:** decompose [workbench-asset-picker.tsx](../../features/product-workbench/sub-features/shared/components/workbench-asset-picker.tsx) — biggest blast radius, most leverage.
