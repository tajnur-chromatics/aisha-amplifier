import type { PlatformType } from "@/features/aisha-scheduler/types";

// --- Top-level tab system ---
export type CalendarTabId = "all" | "scheduled" | "published" | "draft" | "blocked" | "failed" | "ai-planning";

// --- Status filter (all tabs except AI Planning) ---
export type CalendarStatusFilter = Exclude<CalendarTabId, "ai-planning">;

export interface CalendarFilters {
  platform: PlatformType | "all";
  status: CalendarStatusFilter;
  accountId?: number;
}

export const CALENDAR_TABS: { id: CalendarTabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "scheduled", label: "Scheduled" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Draft" },
  { id: "blocked", label: "Blocked" },
  { id: "failed", label: "Failed" },
  { id: "ai-planning", label: "AI Planning" },
];

// --- Post type filter ---
// Maps to contentType from API: 0=text/post, 1=image, 2=reel/video
export type PostTypeFilter = "all" | "text" | "image" | "video";

export const POST_TYPES: { id: PostTypeFilter; label: string }[] = [
  { id: "all", label: "All Types" },
  { id: "text", label: "Text" },
  { id: "image", label: "Image" },
  { id: "video", label: "Video" },
];

// --- Content type filter (for Platform view content type tabs) ---
export type ContentTypeFilter = "all" | "text" | "image" | "video";

export const CONTENT_TYPES: { id: ContentTypeFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "text", label: "Text" },
  { id: "image", label: "Image" },
  { id: "video", label: "Video" },
];

// --- Extended platform type (includes X and YouTube for Platform view icons) ---
export type ExtendedPlatformType = PlatformType | "x" | "youtube";

export const PLATFORM_VIEW_PLATFORMS: {
  id: ExtendedPlatformType;
  label: string;
}[] = [
  { id: "facebook", label: "Facebook" },
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "x", label: "X" },
  { id: "youtube", label: "YouTube" },
];
