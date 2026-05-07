# Content Studio Domain Split

**Date:** April 23, 2026  
**Context:** Refactor discussion and architecture review for the current Content Studio feature  
**Status:** Proposed direction, not yet implemented

---

## Executive Summary

The current Content Studio feature mixes two different entities into one screen and one tab model:

- `BentoAIContent` - content assets, drafts, generated content, unscheduled content
- `BentoScheduler` - scheduler-backed lifecycle records such as draft schedules, scheduled posts, published posts, blocked posts, and failed posts

This is creating structural complexity in both the UI and the data layer. The current implementation already shows the strain through special cases, split state ownership, and awkward naming.

The proposed direction is:

- Keep `Content Studio` for creation workflows and unscheduled content
- Split scheduler-backed lifecycle views into a separate feature
- Use `Content Pipeline` as the product/domain name for the scheduler-backed side

This separation aligns better with the roadmap, especially as advanced creator tooling expands inside Content Studio.

---

## What Was Reviewed

Primary files discussed during the audit:

- `app/(private)/(brand)/brands/[brandId]/content-studio/page.tsx`
- `features/content-studio/hooks/use-content-studio.ts`
- `features/content-studio/hooks/use-unscheduled-content.ts`
- `features/content-studio/hooks/use-accumulated-pages.ts`
- `features/content-studio/components/content-studio-grid.tsx`
- `features/content-studio/components/unscheduled-content-grid.tsx`
- `features/aisha-scheduler/hooks/use-aisha-schedulers.ts`
- `features/aisha-ai-content/hooks/use-aisha-ai-contents.ts`
- `features/aisha-ai-content/services/aisha-ai-content.service.ts`

---

## Verified Problems

## 1. One tab model is representing two different entities

The current tab model combines:

- scheduler states: `drafts`, `scheduled`, `published`, `blocked`, `failed`
- content asset state: `unscheduled`

This is visible in [features/content-studio/types.ts](/Users/sajib/Chromatics/AishaAmplifierFE/features/content-studio/types.ts).

That model is misleading because `unscheduled` is not just another scheduler status. It belongs to a different entity entirely.

## 2. The hook has to special-case that mismatch

[use-content-studio.ts](/Users/sajib/Chromatics/AishaAmplifierFE/features/content-studio/hooks/use-content-studio.ts) builds scheduler params from tab state, then has to explicitly exclude `unscheduled` and branch into separate loading behavior.

That is not a small implementation detail. It is the code telling us the information architecture is wrong.

## 3. The feature has split-brain state

The current screen spreads ownership across:

- URL params
- local React state
- React Query data
- manual accumulated pagination state
- manual optimistic updates
- session storage handoff for related flows

This is a strong signal that the screen is carrying too many responsibilities.

## 4. There are correctness risks already

The review identified real product/code issues, including:

- URL and local tab state are not truly synchronized
- unscheduled content appears to be loaded differently from brand-scoped scheduler content
- unscheduled client-side filtering can incorrectly show an empty state before later pages are loaded

These are not subjective style complaints. They are symptoms of forcing separate domains into one UI contract.

---

## Domain Model Clarification

The clean mental model is:

### Content Studio

Owns creation and asset management:

- Create content
- AI generation
- Product Swap
- Advanced video generation
- editing and iteration workflows
- unscheduled content
- future creator tools

This is the maker workspace.

### Content Pipeline

Owns scheduler-backed operational lifecycle:

- draft schedules
- scheduled content
- published content
- blocked content
- failed content

This is the progression/distribution lifecycle after content exists.

---

## Naming Decision

### Content Studio

Keep `Content Studio`.

Reason:

- It becomes more correct as advanced creator tooling grows
- It fits a creator suite better than a scheduler screen
- It naturally covers create, edit, generate, iterate, and unscheduled asset management

### Content Pipeline

Use `Content Pipeline` for the scheduler-backed feature.

Reason:

- It is semantically accurate for `draft`, `scheduled`, `published`, `blocked`, and `failed`
- It is broader than `Publishing`, which is clean language but slightly too narrow
- It avoids collapsing pre-publish, in-flight, and failed states into a label that only describes successful distribution

### Why not `Publishing`

`Publishing` is clearer in plain product language, but it is not fully accurate for the whole state machine:

- `drafts` are pre-publish
- `failed` and `blocked` are non-success states
- `scheduled` is queued
- `published` is complete

Because of that, `Content Pipeline` is the stronger domain/product label for this specific screen.

---

## Proposed Navigation Split

Recommended top-level split:

- `Content Studio`
- `Content Pipeline`

### Content Studio should own

- create content
- unscheduled content
- AI content generation
- Product Swap
- advanced video generation
- other future creator-suite capabilities

### Content Pipeline should own

- drafts
- scheduled
- published
- blocked
- failed

This gives each area a clean and stable responsibility boundary.

---

## Why This Split Helps

## 1. Reduces special-case logic

`unscheduled` no longer needs to be treated as an exception inside a scheduler-oriented screen.

## 2. Makes naming consistent

`draft` no longer needs to ambiguously refer to both content drafts and scheduler drafts.

## 3. Simplifies data flow

Each screen can query and mutate one primary entity model instead of faking a union.

## 4. Scales with the roadmap

As more creator features arrive, Content Studio stays coherent instead of becoming an overloaded bucket for both creative and operational workflows.

## 5. Makes refactoring safer

A domain split gives clearer ownership for components, hooks, routes, and service contracts.

---

## Suggested Route Direction

Exact route names can be finalized later, but the intended split is:

- `.../content-studio` for creator-suite workflows and unscheduled content
- a new route such as `.../content-pipeline` for scheduler-backed lifecycle views

The key rule is:

- `BentoAIContent` views should not live inside the same tab state machine as `BentoScheduler` views

---

## Implementation Notes For Later

When this refactor starts, the following should be planned explicitly:

1. Extract scheduler lifecycle views out of the current Content Studio feature
2. Move `unscheduled` into the creator-side feature permanently
3. Replace mixed tab models with entity-pure navigation
4. Re-evaluate pagination and filtering so they happen at the correct layer
5. Remove workaround state patterns that exist only because both domains are forced together
6. Revisit sidebar labels, route names, and component ownership as one coordinated IA change

---

## Key Takeaway

The current feature is difficult not because the UI is merely messy, but because the product boundary is wrong.

The healthy split is:

- `Content Studio` for creation and unscheduled content
- `Content Pipeline` for scheduler-backed lifecycle management

That distinction is both more accurate to the codebase today and better aligned with the upcoming creator-suite roadmap.
