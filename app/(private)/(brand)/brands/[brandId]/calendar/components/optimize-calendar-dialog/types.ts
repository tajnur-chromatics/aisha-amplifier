import type { Brand } from "../../hooks/use-brands";

// Step types
export type DateRangeOption = "this-week" | "last-7-days" | "custom";
export type DialogStep = "selection" | "processing" | "summary" | "review";

// --- MOCK DATA: Processing steps for AI optimization ---
export const PROCESSING_STEPS = [
  { id: "posting-time", label: "Analyzing posting time" },
  { id: "engagement", label: "Checking engagement history" },
  { id: "format", label: "Evaluating format mix" },
  { id: "risk", label: "Detecting risk" },
];

// --- MOCK DATA: Summary results ---
export const MOCK_TIMING_IMPROVEMENTS = {
  postsMoved: 3,
  postsShifted: 2,
  changes: [
    {
      title: "Summer Collection La...",
      oldTime: "Feb 3, 9:00 AM",
      newTime: "Feb 3, 11:30 AM",
    },
    {
      title: "Product Spotlight",
      oldTime: "Feb 3, 9:00 AM",
      newTime: "Feb 4, 2:00 PM",
    },
  ],
  additionalChanges: 1,
};

export const MOCK_FORMAT_OPTIMIZATION = {
  reelsChange: { from: 4, to: 5 },
  staticImagesChange: { from: 3, to: 2 },
  insight: "Reels currently drive 32% higher saves for Luna Wear.",
};

export const MOCK_RISK_WARNINGS = [
  "Sunday 12–2 PM historically low engagement",
  "Heavy posting cluster on Wednesday",
];

// --- MOCK DATA: Review changes list ---
export const MOCK_REVIEW_CHANGES = [
  {
    id: 1,
    title: "Summer Collection Launch",
    currentTime: "Feb 3, 9:00 AM",
    suggestedTime: "Feb 3, 11:30 AM",
    reason: "Higher engagement window for Reels",
  },
  {
    id: 2,
    title: "We're launching something incredible..",
    currentTime: "Feb 4, 10:00 AM",
    suggestedTime: "Feb 3, 11:30 AM",
    reason: "Avoid low-activity morning slot",
  },
  {
    id: 3,
    title: "New summer collection dropping this weekend!",
    currentTime: "Feb 6, 12:00 PM",
    suggestedTime: "Feb 3, 11:30 AM",
    reason: "Peak shopping hours",
  },
];

// Prop types for step components
export interface SelectionStepProps {
  brands: Brand[] | undefined;
  dateRange: DateRangeOption;
  selectedBrands: Set<number>;
  selectedPlatforms: Set<string>;
  onDateRangeChange: (option: DateRangeOption) => void;
  onBrandToggle: (brandId: number) => void;
  onAllBrandsToggle: () => void;
  onPlatformToggle: (platform: string) => void;
  onCancel: () => void;
  onAnalyze: () => void;
}

export interface ProcessingStepProps {
  completedSteps: Set<string>;
  progress: number;
}

export interface SummaryStepProps {
  onCancel: () => void;
  onReviewChanges: () => void;
  onApplyOptimization: () => void;
}

export interface ReviewStepProps {
  selectedChanges: Set<number>;
  onToggleChange: (changeId: number) => void;
  onToggleAll: () => void;
  onBackToSummary: () => void;
  onApplyOptimization: () => void;
}
