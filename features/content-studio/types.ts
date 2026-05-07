import { AishaSchedulerStatus } from "@/features/aisha-scheduler/types";

// Tab definitions
export type ContentStudioTabId = "all" | "drafts" | "scheduled" | "published" | "blocked" | "failed" | "unscheduled";

export const CONTENT_STUDIO_TABS: { id: ContentStudioTabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "drafts", label: "Drafts" },
  { id: "scheduled", label: "Scheduled" },
  { id: "published", label: "Published" },
  { id: "blocked", label: "Blocked" },
  { id: "failed", label: "Failed" },
  { id: "unscheduled", label: "Unscheduled" },
];

// Map tab IDs to AishaSchedulerStatus for API filtering
export const TAB_TO_STATUS: Record<Exclude<ContentStudioTabId, "all" | "unscheduled">, AishaSchedulerStatus> = {
  drafts: AishaSchedulerStatus.Draft,
  scheduled: AishaSchedulerStatus.Scheduled,
  published: AishaSchedulerStatus.Published,
  blocked: AishaSchedulerStatus.Blocked,
  failed: AishaSchedulerStatus.Failed,
};

// Sort options
export type SortOption = "newest" | "oldest";

export const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: "newest", label: "Newest First" },
  { id: "oldest", label: "Oldest First" },
];

// Content type filter
export type ContentTypeFilter = "all" | "post" | "image" | "reel";

export const CONTENT_TYPE_OPTIONS: {
  id: ContentTypeFilter;
  label: string;
}[] = [
  { id: "all", label: "All Types" },
  { id: "post", label: "Post" },
  { id: "image", label: "Image" },
  { id: "reel", label: "Reel" },
];

// Platform filter
export type PlatformFilter = "all" | "facebook" | "instagram" | "tiktok";

export const PLATFORM_OPTIONS: { id: PlatformFilter; label: string }[] = [
  { id: "all", label: "All Platform" },
  { id: "facebook", label: "Facebook" },
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
];

// Generate with AI - data passed from modal to review page
export interface GeneratedAiContent {
  caption: string;
  hashtags: string[];
  callToAction: string;
  concept: string;
  visualPlan: string;
  productionGuidance: string;
  confidenceScore: number;
}

export const AI_GENERATED_CONTENT_KEY = "aisha:ai-generated-content";

// Edit post - data passed from card to edit page
export const EDIT_POST_DATA_KEY = "aisha:edit-post-data";
