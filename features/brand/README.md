# Brand

Core brand management module. Handles brand CRUD operations, social platform connections, data collection, analytics, and brand configuration with AI settings.

## Key Files

### `components/`

- `brand-configuration-form.tsx` -- Top-level brand configuration form
- `brand-configuration/basic-info-section.tsx` -- Brand name, description, and category fields
- `brand-configuration/brand-card-header.tsx` -- Brand card header display
- `brand-configuration/brand-voice-section.tsx` -- Brand voice and tone settings
- `brand-configuration/ai-settings-section.tsx` -- AI behavior configuration for the brand
- `brand-configuration/content-guardrails-section.tsx` -- Content safety guardrails

### `hooks/`

Brand CRUD:
- `useBrands` -- Fetch paginated list of brands
- `useBrand` -- Fetch a single brand by ID
- `useCreateBrand` / `useUpdateBrand` / `useDeleteBrand` -- CRUD mutations
- `useUpdateBrandActiveStatus` -- Toggle brand active/inactive

Social connections:
- `useConnectedPages` -- Fetch connected Facebook, Instagram, and TikTok pages for a brand

Data collection:
- `useTriggerDataCollection` -- Trigger data collection for a brand's connected pages
- `useDataCollectionStatus` -- Check data collection progress

Analytics:
- `useBestContentChartData` -- Fetch best-performing content chart data

Configuration:
- `useBrandConfigurationForm` -- Form state management for brand configuration (React Hook Form + Zod)

### `services/`

- `brand.service.ts` -- API service for all brand endpoints

### `types/`

- `index.ts` -- Core `Brand` type and related interfaces
- `brand-configuration.types.ts` -- Configuration form types

### `validation/`

- `brand-configuration.schema.ts` -- Zod schema for brand configuration form validation

### `constants/`

- `brand-configuration.constants.ts` -- Default values for brand configuration

## Usage

This is a foundational feature used throughout the app. Brand data is consumed by the dashboard, scheduler, content management, and AI features. The brand configuration form is rendered in brand settings pages and during onboarding.
