# Brand Settings

Multi-step settings interface for configuring brand identity, connected accounts, pages, preferences, and AI persona. Uses URL-based step navigation (`?step=1` through `?step=5`) with a sidebar layout.

## Key Files

- `components/brand-settings-container.tsx` -- Main container that renders the active step based on URL search params
- `components/brand-settings-layout.tsx` -- Two-column layout (sidebar + content area)
- `components/sidebar-navigation.tsx` -- Step navigation sidebar with 5 steps: Brand Configuration, Accounts, Pages, Preferences, AI Persona
- `components/steps/brand-configuration.tsx` -- Step 1: Brand identity and visual elements
- `components/steps/accounts.tsx` -- Step 2: Connected social accounts and integrations
- `components/steps/pages.tsx` -- Step 3: Page and content settings
- `components/steps/preferences.tsx` -- Step 4: Brand preferences
- `hooks/use-brand-settings.ts` -- URL-driven step navigation hook (currentStep, navigateToStep, goToNextStep, goToPreviousStep)

## Usage

Rendered at the brand settings route. The `BrandSettingsContainer` reads `?step=N` from the URL and renders the corresponding step component. Step 5 (AI Persona) delegates to the `ai-assistant-settings` feature module.
