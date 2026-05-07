# AI Content Planning

AI-powered content planning feature that generates weekly posting plans and manages content queues for connected social media pages.

## Overview

This feature provides intelligent content planning capabilities including:
- AI-generated weekly posting plans based on brand DNA
- Content queue management
- Performance tracking integration
- Pending decision management for content approval workflows

## Structure

```
ai-content-planning/
├── components/          # UI components
│   ├── ai-planning-page.tsx           # Main planning page
│   ├── ai-planning-header.tsx         # Page header
│   ├── ai-planning-skeleton.tsx       # Loading skeleton
│   ├── behavior-section.tsx           # Behavior analysis section
│   ├── brand-dna-info.tsx             # Brand DNA display
│   ├── content-queue.tsx              # Content queue list
│   ├── content-queue-item.tsx         # Individual queue item
│   ├── page-avatar.tsx                # Page avatar with platform icon
│   ├── pending-decisions-section.tsx  # Pending approvals
│   ├── performance-strip.tsx          # Performance metrics
│   ├── plan-section.tsx               # Plan display section
│   ├── post-type-counter-row.tsx      # Post type counter
│   ├── weekly-plan-view.tsx           # Weekly plan list
│   ├── weekly-plan-dialog.tsx         # Weekly plan dialog (barrel export)
│   ├── weekly-plan-dialog-container.tsx # Dialog logic
│   ├── weekly-plan-dialog-types.ts    # Dialog type definitions
│   └── weekly-plan-dialog-view.tsx    # Dialog UI
├── hooks/               # React hooks
│   ├── use-ai-planning-data.ts        # Main data fetching hook
│   ├── use-connected-pages-options.ts # Connected pages helper
│   ├── use-content-queue.ts           # Content queue management
│   ├── use-post-type-counter.ts       # Post type counter logic
│   ├── use-weekly-plan.ts             # Weekly plan queries
│   └── use-weekly-plan-mutations.ts   # Create/update mutations
├── services/            # API services
├── types/               # TypeScript type definitions
└── utils/               # Utility functions
    └── post-types.ts    # Post type parsing utilities
```

## Key Components

### WeeklyPlanDialog
Modal dialog for creating/editing weekly content plans with:
- Page/account selection
- Target date picker
- AI-generated plan goal (editable)
- Post type distribution (Text/Image/Video)
- Brand DNA context display

### AIPlanningPage
Main planning dashboard showing:
- Performance metrics
- AI-generated plans
- Content queue
- Pending decisions
- Behavior analysis

## Usage

### Import Weekly Plan Dialog

```typescript
import { WeeklyPlanDialog } from "@/features/ai-content-planning/components/weekly-plan-dialog";

<WeeklyPlanDialog
  open={isOpen}
  onOpenChange={setIsOpen}
  brandId={brandId}
  item={editItem} // Optional: for edit mode
/>
```

### Import Weekly Plan View

```typescript
import { WeeklyPlanView } from "@/features/ai-content-planning/components/weekly-plan-view";
```

## Dependencies

- **UI Components**: shadcn/ui (Dialog, Form, Select, Textarea, etc.)
- **State Management**: TanStack React Query
- **Forms**: React Hook Form + Zod
- **Date Handling**: date-fns
- **Platform Integration**: Facebook, Instagram, TikTok

## Related Features

- **Calendar**: Uses AI planning for calendar content generation
- **Content Studio**: Integrates weekly planning sidebar
- **Brand**: Connects to brand DNA and page preferences
- **Dashboard**: Shares day-wise plan data
