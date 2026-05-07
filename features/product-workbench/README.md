# Product Workbench Feature

## Overview
The Product Workbench feature provides a workspace for managing product content and AI-generated assets. Users can create workbenches to organize their product assets, upload media files, and generate new content using AI.

## Directory Structure
```
features/product-workbench/
├── components/          # UI components
│   ├── create-workbench-dialog.tsx      # Dialog for creating new workbenches
│   ├── generation-job-card.tsx          # Card displaying generation job status
│   ├── product-workbench-container.tsx  # Main container component
│   ├── product-workbench-empty.tsx      # Empty state component (animated)
│   ├── product-workbench-grid.tsx       # Responsive grid + AnimatePresence
│   ├── workbench-card.tsx               # Listing card (asset preview + hover actions)
│   ├── workbench-card-preview.tsx       # 2x2 mosaic preview with overflow badge
│   ├── upload-asset-dialog.tsx          # Dialog for uploading assets
│   ├── workbench-assets-tab.tsx         # Assets management tab
│   ├── workbench-detail-container.tsx   # Detail view container with tabs
│   ├── workbench-detail-header.tsx      # Header with navigation and tabs
│   ├── workbench-jobs-tab.tsx           # Generation jobs tab
│   └── workbench-settings-tab.tsx       # Workbench details/settings tab (UI/UX enhanced)
├── hooks/              # React Query hooks
│   ├── use-product-workbench.ts
│   ├── use-product-workbench-asset.ts
│   └── use-product-workbench-generation-job.ts
├── services/           # API service modules
│   ├── product-workbench.service.ts
│   ├── product-workbench-asset.service.ts
│   └── product-workbench-generation-job.service.ts
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Shared helpers
│   ├── cloudinary-thumb.ts              # Cloudinary video -> still-frame JPG URL
│   └── build-scene-flow-prompt.ts      # Prompt builder for Scene Flow generation
├── sub-features/    # Feature modules (each follows container-presentation pattern)
│   ├── shared/       # Shared primitives consumed by all sub-features
│   │   ├── components/
│   │   │   ├── asset-browser-panel.tsx  # Tabs: Workbench assets, Brand DNA, Upload
│   │   │   ├── asset-thumbnail-tile.tsx  # Draggable asset tile with preview
│   │   │   ├── drag-ghost.tsx           # Drag overlay visual
│   │   │   ├── panel-empty.tsx           # Empty state
│   │   │   ├── panel-loader.tsx         # Loading spinner
│   │   │   ├── panel-upload-tile.tsx     # Upload tile
│   │   │   └── section-label.tsx        # Title + hint helper
│   │   └── types/
│   │       └── workbench-slot.types.ts   # SlotAsset, DragPayload
│   ├── product-swap/  # Replace products in video with new assets
│   │   └── [see sub-features/product-swap]
│   └── scene-flow/    # Multi-keyframe image-to-video generation
│       └── [see sub-features/scene-flow]
└── index.ts            # Public API exports
```

## Components

### WorkbenchSettingsTab (Recently Enhanced)
The Workbench Details tab has been redesigned with improved UI/UX:

**Features:**
- Card-based layout with three distinct sections
- Edit Details card with name/description form and character counter
- Information card displaying metadata (Workbench ID, expiration date)
- Danger Zone card for destructive actions
- Copy-to-clipboard functionality for Workbench ID
- Success/error toast notifications
- Character counter for description field (500 char limit)
- Visual indicators for expired workbenches
- Icons for better visual hierarchy

**File:** `components/workbench-settings-tab.tsx`

### Other Key Components
- **WorkbenchDetailContainer**: Main container with tab navigation (Assets, Jobs, Details)
- **WorkbenchAssetsTab**: Asset grid with upload, preview, and delete functionality
- **WorkbenchJobsTab**: Generation job list with filtering and status indicators
- **ProductWorkbenchGrid**: Responsive listing grid (`1 / 2 / 3 / 4 / 5` columns at `sm / lg / xl / 2xl`) wrapped in `AnimatePresence` for entry / exit / reflow animations.
- **WorkbenchCard**: Listing card. Spotlights the workbench's generation jobs by fetching the most recent 8 via `useProductWorkbenchGenerationJobs({ PageSize: 8 })`. Succeeded jobs with an `outputUrl` become the mosaic preview tiles (image or Cloudinary video still), `pagination.totalItems` drives the "N generations" pill, and an inline chip surfaces any currently running / queued jobs. Footer has a prominent full-width primary `Manage Workbench` CTA linking to the jobs tab; hover reveals a settings shortcut. Expiry is formatted client-side with an amber highlight when within 7 days.
- **WorkbenchCardPreview**: Generic 1 / 2 / 3 / 4-up mosaic that takes `{ url, isVideo }` tiles plus `totalCount` for the `+N` overflow chip. Images fade in on load; Cloudinary video URLs render as still frames via `utils/cloudinary-thumb.ts`.

## Types

### ProductWorkbench
```typescript
interface ProductWorkbench {
  productWorkbenchId: number;
  name: string | null;
  description: string | null;
  expiresAt: string | null;
}
```

### Related Types
- `ProductWorkbenchAsset`: Asset with type, URL, and source
- `ProductWorkbenchGenerationJob`: Generation job with status and outputs
- Enums: `MediaType`, `AssetSourceType`, `WorkbenchGenerationStatusType`, `GenerationJobType`

See `types/index.ts` for complete type definitions.

## API Integration

### Services
All API calls use the centralized Axios instance from `@/services/api.ts`:

- `getProductWorkbenches()`: Fetch all workbenches for a brand
- `getProductWorkbench(id)`: Fetch single workbench details
- `createProductWorkbench(data)`: Create new workbench
- `updateProductWorkbench(data)`: Update workbench name/description
- `deleteProductWorkbench(id)`: Delete workbench and all assets

### Endpoints
Base URL: `/ProductWorkbench`

- `GET /ProductWorkbench` - List workbenches (with BrandId, pagination)
- `GET /ProductWorkbench/{id}` - Get workbench by ID
- `POST /ProductWorkbench` - Create workbench
- `PUT /ProductWorkbench` - Update workbench
- `DELETE /ProductWorkbench/{id}` - Delete workbench

## Hooks

### Data Fetching
- `useProductWorkbench(id)`: Fetch single workbench
- `useProductWorkbenches(params)`: Fetch workbench list with pagination
- `useProductWorkbenchAssets(params)`: Fetch assets for a workbench
- `useProductWorkbenchGenerationJobs(params)`: Fetch generation jobs

### Mutations
- `useCreateProductWorkbench()`: Create workbench mutation
- `useUpdateProductWorkbench()`: Update workbench mutation
- `useDeleteProductWorkbench()`: Delete workbench mutation
- `useDeleteProductWorkbenchAsset()`: Delete asset mutation
- `useCreateProductWorkbenchGenerationJob()`: Create generation job mutation

## Routes

- `/brands/[brandId]/product-workbench` - Main workbench list
- `/brands/[brandId]/product-workbench/[workbenchId]` - Workbench detail view
  - Tab: `?tab=assets` - Assets management
  - Tab: `?tab=jobs` - Generation jobs
  - Tab: `?tab=details` - Workbench settings/details
- `/brands/[brandId]/product-workbench/[workbenchId]/jobs/new` - Create new generation job
- `/brands/[brandId]/product-workbench/[workbenchId]/jobs/product-swap` - Product Swap generation
- `/brands/[brandId]/product-workbench/[workbenchId]/jobs/scene-flow` - Scene Flow generation

## Testing

### Test IDs
All interactive elements include `data-testid` attributes:
- `workbench-name-input`, `workbench-description-input`
- `save-changes-button`, `delete-workbench-button`, `confirm-delete-button`
- `copy-workbench-id`
- `tab-assets`, `tab-jobs`, `tab-details`

### Test Files
Test files are co-located with source files using `.test.tsx` extension.

## Recent Updates

### Workbench Listing Redesign
- Responsive grid with up to 5 columns on `2xl` displays (4 on MBP 14" / `xl`).
- Cards spotlight **generation jobs** (the workbench's primary output): succeeded job outputs drive a 2x2 mosaic preview, total generations are shown in a corner pill, and a live chip surfaces any running / queued jobs.
- Prominent full-width primary `Manage Workbench` CTA in the footer linking to the jobs tab.
- Hover reveals a settings shortcut on the preview.
- Expiry formatting is relative (`Expires in 3 days`, etc.) with amber highlight within 7 days.
- Framer Motion `AnimatePresence` handles enter / exit / reflow; hover lift via `whileHover`.

### UI/UX Enhancements (Workbench Details Tab)
- Redesigned with card-based layout for better visual hierarchy
- Added metadata display (Workbench ID, expiration date with status)
- Implemented character counter for description field
- Added success/error toast notifications
- Improved button styling consistency (primary for save, destructive for delete)
- Added copy-to-clipboard for Workbench ID
- Enhanced danger zone with subtle background and warning icon
- Added visual indicators for expired workbenches

## Design System

### Styling
- Tailwind CSS utility classes
- shadcn/ui components (Card, Button, Dialog, AlertDialog, Form, Input, Textarea)
- Lucide React icons
- Consistent spacing using Tailwind scale (4, 6, 8)
- Color scheme follows app theme (supports dark mode)

### Patterns
- Card-based layout for content sections
- Icon + title headers for each section
- Subtle borders and backgrounds for visual separation
- Primary color for positive actions, destructive for negative actions
- Proper loading states with spinner icons
- Toast notifications for user feedback

## Sub-Features

### Architecture

Sub-features live under `sub-features/` and each follows the container-presentation pattern:

```
sub-features/<name>/
├── components/    # Presentation components (pure UI, no business logic)
├── hooks/         # Custom hooks (container layer: state + API calls)
├── types/         # Feature-specific TypeScript types
└── index.ts       # Barrel export
```

Shared primitives (asset browser, drag-drop tiles, loaders, labels) live in `sub-features/shared/` and are re-exported from each sub-feature's barrel so consumers import everything from a single path.

### Product Swap (`sub-features/product-swap/`)

Replaces products in existing video footage with user-provided product images.

**Route:** `/brands/[brandId]/product-workbench/[workbenchId]/jobs/product-swap`

**UI layout (3-pane):**
- Left (25%): Asset browser panel (Workbench / Brand DNA / Upload tabs)
- Middle (50%): Source video drop zone + product image slots
- Right (25%): Duration slider + optional direction textarea

**Key states:**
- `videoSlot` + at least 1 `imageSlot` filled to enable Generate
- Drag-drop via `@dnd-kit` with type validation (videos only in video slot, images only in image slots)

### Scene Flow (`sub-features/scene-flow/`)

Multi-keyframe image-to-video generation: 2-5 ordered images become waypoints for a seamless AI-generated video.

**Route:** `/brands/[brandId]/product-workbench/[workbenchId]/jobs/scene-flow`

**UI layout (3-pane):**
- Left (25%): Asset browser panel (images only, via `mediaTypeFilter="image"`)
- Middle (50%): 5-slot keyframe grid with START/END/KF badges and flow indicator
- Right (25%): Duration slider (auto-suggests `count * 3s`, user-adjustable) + optional direction textarea

**Key states:**
- Minimum 2 keyframes required to generate
- Duration auto-calculated on keyframe add/remove; user slider override persists until count changes
- Rejects video assets with a toast error
