# Setting AI Assistant

Multi-step configuration stepper for setting up the AI assistant. Guides users through defining their brand persona, target audience, safety guardrails, and content customization preferences.

## Key Files

- `component/setting-ai-assistant-stepper.tsx` — Reusable stepper UI component that renders numbered steps with completion states, connector lines, and icons.
- `component/setting-persona.tsx` — Step for configuring the AI persona (brand voice, tone, personality).
- `component/setting-audience.tsx` — Step for defining the target audience.
- `component/setting-guardrails.tsx` — Step for setting content safety guardrails and restrictions.
- `component/setting-customization-preference.tsx` — Step for content customization preferences.
- `component/setting-ai-customization.tsx` — AI customization settings.
- `component/setting-preference.tsx` — General preference settings.
- `component/onboarding-buttons.tsx` — Navigation buttons (Next, Back, Skip) for the stepper flow.
- `component/ai-setup-progress-card.tsx` — Card showing AI setup completion progress.
- `component/containers/ai-customization-container.tsx` — Container wrapping AI customization logic.
- `component/containers/audience-container.tsx` — Container wrapping audience definition logic.
- `component/containers/guardrails-container.tsx` — Container wrapping guardrails logic.
- `component/containers/preference-container.tsx` — Container wrapping preference logic.

## Usage

Rendered in the settings or onboarding flow. Each step delegates to the corresponding sub-feature in `features/social/` (persona, audience-definition, guardrails-safety, customization-preference) for data fetching and mutations.

```tsx
<SettingAiAssistantStepper steps={steps} currentStep={2} />
```
