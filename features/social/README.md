# Social

Large configuration module containing all the sub-features that power AI-driven social media content generation. Each subdirectory is a self-contained module with its own hooks, services, types, validation, and components.

## Sub-modules

### `ai-training/`
Triggers AI model training on collected social media data. Provides `useTrainAi` hook and training service.

### `audience-definition/`
Defines the target audience for AI content generation (demographics, interests, behaviors). Includes hook, service, types, and validation.

### `collected-posts/`
Fetches and manages collected posts from connected Facebook, Instagram, and TikTok pages. Provides hooks for fetching posts (with infinite scroll support), fetching comments, and deleting posts per platform.

### `custom-post-generator/`
Creates and manages custom text posts with AI assistance. Includes a full page with grid view, detail view, form, publish dialog, and delete confirmation. CRUD hooks and service against `/CustomPostGenerator`.

### `custom-prompts/`
Configures custom AI prompts that guide content generation tone and style. Includes a form component, hook, service, and Zod validation.

### `customization-preference/`
Manages AI customization preferences such as emoji usage, hashtag preferences, and content formatting. Includes form component, hook, service, and validation.

### `data-collection/`
Triggers data collection from connected Facebook and Instagram pages. Provides hooks for initiating collection and UI components (card, modal) showing collection status.

### `guardrails-safety/`
Defines content safety guardrails (topics to avoid, content restrictions). Includes form component, hook, service, and types.

### `image-generator/`
Creates and manages AI-generated image posts. Full page with grid view, detail view, image preview modal, publish dialog, and delete confirmation. CRUD hooks and service against `/CustomImageGenerator`.

### `persona/`
Manages the AI persona profile (brand voice, tone, personality traits). Includes card, detail dialog, edit dialog with dynamic form fields, delete dialog, constants for field configuration, and Zod validation.

### `reel-generator/`
Creates and manages AI-generated video reels. Full page with grid view, detail view, publish dialog, and delete confirmation. CRUD hooks and service against `/CustomReelGenerator`.

### `safety-guardrails/`
Alternative guardrails configuration with its own form, hook, service, types, and validation schema.

### `target-audience/`
Manages target audience profiles with CRUD operations. Includes section component, card, form modal, delete dialog, and empty state. Service against `/TargetAudience`.

### `user-preferences/`
Manages per-user post preferences including content types, platforms, language, daily limits, and profile photo. Features a multi-section preferences modal with Cloudinary image upload.

### `hooks/`
- `use-social-connect-modal.ts` — Controls the social connection modal visibility.

## Usage

These sub-modules are consumed by the Social Studio onboarding steps, the AI assistant settings stepper, and various content creation pages. They are typically not used directly from route pages but rather composed by higher-level feature containers.

```tsx
// Example: using custom post generator
const { posts, createPost, deletePost } = useCustomPostGenerator(brandId);

// Example: using persona
const { persona, updatePersona } = useUserAiPersonaProfile();
```
