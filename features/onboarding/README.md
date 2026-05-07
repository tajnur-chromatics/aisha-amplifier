# Onboarding

Multi-step onboarding flow for new users. Guides users through 8 steps: welcome, brand creation, platform selection, page selection, ownership verification, preferences, brand voice analysis, and adding additional brands.

## Key Files

- `components/onboarding-stepper.tsx` -- Visual step progress indicator
- `components/onboarding-header.tsx` -- Header displayed during onboarding
- `components/onboarding-page-header.tsx` -- Per-step page header with title and description
- `components/onboarding-card.tsx` -- Reusable card wrapper for onboarding content
- `components/onboarding-step-transition.tsx` -- Animated transition between steps
- `components/bottom-action-buttons.tsx` -- Navigation buttons (back/next/skip) at the bottom of each step
- `components/brand-voice-analysis-card.tsx` -- Card displaying AI brand voice analysis results
- `components/onboarding-check.tsx` -- Guard component that checks onboarding completion status
- `config/onboarding.ts` -- Step configuration: path-to-step mapping, step labels, `getStepFromPath`, `getPreviousPath` utilities. Defines all 8 steps (welcome, brand, platform, page, ownership, preference, brand-voice, another-brand)
- `hook/use-onboarding-check.ts` -- Hook for checking whether the current user has completed onboarding

## Usage

Rendered at `/onboarding/*` routes for new users. Each step maps to a sub-route (e.g., `/onboarding/brand`, `/onboarding/platform`). The `onboarding-check` component redirects users to onboarding if they haven't completed it. Step configuration in `config/onboarding.ts` drives navigation and progress display.
