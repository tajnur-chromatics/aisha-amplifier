# Brand Plan

AI-powered content plan generation for brands. Fetches existing plans and triggers on-demand plan generation.

## Key Files

### `hooks/`

- `useBrandPlans` -- Fetch paginated content plans for a brand by ID (5-minute stale time)
- `useOnDemandGeneratePlan` -- Mutation hook to trigger immediate AI plan generation for a brand; invalidates the brand-plans cache on success

### `services/`

- `brand-plan.service.ts` -- API service for fetching plans (`getBrandPlans`) and triggering generation (`onDemandGeneratePlan`)

### `types/`

- `index.ts` -- Types for plan data, request parameters, and paginated responses

## Usage

Used by the brand dashboard to display daily/weekly content plans and allow users to regenerate plans on demand. The `useBrandPlans` hook is consumed by `features/brand-dashboard` via the `useBrandOverviewData` composite hook.
