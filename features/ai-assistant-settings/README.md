# AI Assistant Settings

Configuration UI for customizing the AI assistant's behavior per brand. Organized as a sidebar-navigated settings panel with four sections.

## Key Files

- `components/ai-settings-container.tsx` -- Main container that manages section routing via URL search params and renders the active section
- `components/settings-sidebar.tsx` -- Sidebar navigation for switching between settings sections
- `components/sections/target-audience-section.tsx` -- Configure the AI's target audience parameters
- `components/sections/prompt-customization-section.tsx` -- Customize AI prompt templates and instructions
- `components/sections/guardrails-safety-section.tsx` -- Set content guardrails and safety rules
- `components/sections/persona-section.tsx` -- Define the AI persona's tone, style, and personality

## Usage

Rendered within the brand settings area. The container reads the `?section=` query parameter to determine which section to display (defaults to `audience`). Navigation updates the URL without a full page reload.
