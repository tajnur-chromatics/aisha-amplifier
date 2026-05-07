import { PlatformType } from "./content-hub-analytics.types";

// Date filter options for UI
export type DateFilterOption = "all-time" | "today" | "last-week" | "last-month";

// Content Hub specific filter state
export interface ContentHubFilterState {
  platforms: number[]; // PlatformType enum values [0=Facebook, 1=Instagram, 2=TikTok]
  userPageTokenIds: number[]; // Multi-select page/account IDs
  sentiments: string[]; // ["Positive", "Neutral", "Mixed", "Negative"]
  contentTypes: string[]; // ["image", "reel"] or empty for All
  dateRange: DateFilterOption;
}

// Initial/default filter state
export const initialContentHubFilterState: ContentHubFilterState = {
  platforms: [],
  userPageTokenIds: [],
  sentiments: [],
  contentTypes: [],
  dateRange: "all-time",
};

// Sentiment options for UI
export const SENTIMENT_OPTIONS = [
  { value: "Positive", label: "Positive", emoji: "😊" },
  { value: "Neutral", label: "Neutral", emoji: "😐" },
  { value: "Mixed", label: "Mixed", emoji: "😕" },
  { value: "Negative", label: "Negative", emoji: "😢" },
] as const;

// Content type options for UI
export const CONTENT_TYPE_OPTIONS = [
  { value: "image", label: "Image" },
  { value: "reel", label: "Reels" },
] as const;

// Platform options for UI
export const PLATFORM_OPTIONS = [
  { value: PlatformType.Facebook, label: "Facebook", disabled: false },
  { value: PlatformType.Instagram, label: "Instagram", disabled: false },
  { value: PlatformType.TikTok, label: "TikTok", disabled: true, comingSoon: true },
] as const;

// Date range options for UI
export const DATE_RANGE_OPTIONS = [
  { value: "all-time", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "last-week", label: "Last Week" },
  { value: "last-month", label: "Last Month" },
] as const;

/**
 * Convert date range option to StartDate/EndDate params
 */
export const getDateRangeParams = (
  option: DateFilterOption
): { startDate?: string; endDate?: string } => {
  const now = new Date();
  const formatDate = (d: Date) => d.toISOString();

  switch (option) {
    case "today": {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return { startDate: formatDate(today), endDate: formatDate(new Date()) };
    }
    case "last-week": {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return { startDate: formatDate(weekAgo), endDate: formatDate(now) };
    }
    case "last-month": {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      return { startDate: formatDate(monthAgo), endDate: formatDate(now) };
    }
    default:
      return { startDate: undefined, endDate: undefined };
  }
};

/**
 * Encode filter state to URL search params
 */
export const encodeFiltersToParams = (
  filters: ContentHubFilterState
): URLSearchParams => {
  const params = new URLSearchParams();

  if (filters.platforms.length > 0) {
    params.set("platforms", filters.platforms.join(","));
  }
  if (filters.userPageTokenIds.length > 0) {
    params.set("profiles", filters.userPageTokenIds.join(","));
  }
  if (filters.sentiments.length > 0) {
    params.set("sentiments", filters.sentiments.join(","));
  }
  if (filters.contentTypes.length > 0) {
    params.set("contentTypes", filters.contentTypes.join(","));
  }
  if (filters.dateRange !== "all-time") {
    params.set("dateRange", filters.dateRange);
  }

  return params;
};

/**
 * Decode URL search params to filter state
 */
export const decodeFiltersFromParams = (
  searchParams: URLSearchParams
): ContentHubFilterState => {
  const platforms = searchParams.get("platforms");
  const profiles = searchParams.get("profiles");
  const sentiments = searchParams.get("sentiments");
  const contentTypes = searchParams.get("contentTypes");
  const dateRange = searchParams.get("dateRange") as DateFilterOption | null;

  return {
    platforms: platforms ? platforms.split(",").map(Number).filter((n) => !isNaN(n)) : [],
    userPageTokenIds: profiles ? profiles.split(",").map(Number).filter((n) => !isNaN(n)) : [],
    sentiments: sentiments ? sentiments.split(",") : [],
    contentTypes: contentTypes ? contentTypes.split(",") : [],
    dateRange: dateRange || "all-time",
  };
};
