import { LucideIcon } from "lucide-react";
import { ensureUtcTimestamp } from "@/utils/date";

// Enums
// Platform values: 0 = Facebook, 1 = Instagram, 2 = TikTok
export enum PlatformType {
  Facebook = 0,
  Instagram = 1,
  TikTok = 2,
}

export enum HistoryType {
  Daily = 1,
  Weekly = 2,
  Monthly = 3,
}

// Query Parameters
export interface ContentHubAnalyticsParams {
  BrandId?: number;
  Platforms?: number[];
  UserPageTokenIds?: number[];
  UserSocialTokenId?: number;
  Sentiments?: string[];
  ContentTypes?: string[];
  ContentGrade?: string;
  Language?: string;
  StartDate?: string;
  EndDate?: string;
  TopTenPercentByEngagement?: boolean;
  AboveAverageReach?: boolean;
  LowPerforming?: boolean;
  HighVirality?: boolean;
  PublishingStatus?: string;
  SortBy?: string;
  SortDescending?: boolean;
  UserPrompt?: string;
  PageNumber?: number;
  PageSize?: number;
}

export interface ContentHubAnalyticsByIdParams {
  platformType?: PlatformType;
}

export interface ContentHubAnalyticsHistoryParams {
  platformType?: PlatformType;
  historyType?: HistoryType;
}

// Pagination
export interface PaginationMetadata {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

// Main Content Hub Analytics Entity
export interface ContentHubAnalytics {
  facebookContentAnalyticsId: number | null;
  instagramContentAnalyticsId: number | null;
  postId: string | null;
  mediaId: string | null;
  pageName: string | null;
  pageProfilePicUrl: string | null;
  pageId?: string | null;
  accountName: string | null;
  accountProfilePicUrl: string | null;
  platformType: number;
  userPageTokenId: number;
  imageUrl: string | null;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  platform: string | null;
  content: string | null;
  postedOn: string | null;
  contentType: string | null;
  viewCount: number | null;
  likeCount: number | null;
  commentCount: number | null;
  shareCount: number | null;
  saveCount: number | null;
  engagementRate: number | null;
  totalReach: number | null;
  impressions: number | null;
  sentiment: string | null;
  sentimentScore: number | null;
  contentScore: number | null;
  reactionLike: number | null;
  reactionLove: number | null;
  reactionHaha: number | null;
  reactionWow: number | null;
  reactionSad: number | null;
  reactionAngry: number | null;
  reactionCare: number | null;
  reactionCount: number | null;
  engagementReasoning: string | null;
  reachReasoning: string | null;
  impressionReasoning: string | null;
  sentimentReasoning: string | null;
  performanceReasoning: string | null;
  suggestedRevisedPost: string | null;
  suggestedHashtags: string | null;
  suggestedPostingTime: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

// History Data
export interface ContentHubAnalyticsHistory {
  facebookContentAnalyticsHistoryId: number | null;
  instagramContentAnalyticsHistoryId: number | null;
  facebookContentAnalyticsId: number | null;
  instagramContentAnalyticsId: number | null;
  platformType: number;
  viewCount: number | null;
  likeCount: number | null;
  commentCount: number | null;
  shareCount: number | null;
  saveCount: number | null;
  totalReactions: number | null;
  engagementRate: number | null;
  totalReach: number | null;
  impressions: number | null;
  sentiment: string | null;
  sentimentScore: number | null;
  contentScore: number | null;
  historyType: number;
  createdAt: string | null;
}

// Response Types
export interface ContentHubAnalyticsResponse {
  data: ContentHubAnalytics[];
  pagination: PaginationMetadata;
}

// Component Props Types
export interface InsightItem {
  value: string | number;
  label: string;
}

export interface PerformanceMetrics {
  value: string | number;
  label: string;
  icon: LucideIcon | React.FC<React.SVGProps<SVGSVGElement>>;
}

export interface ReactionItem {
  icon: LucideIcon | React.FC<React.SVGProps<SVGSVGElement>>;
  count: number;
}

// Feed Feature Card Props derived from API
export interface ContentHubFeedCardData {
  id: number;
  platformType: PlatformType;
  postImage: string | null;
  thumbnailUrl: string | null;
  pageName: string;
  accountName: string;
  postType: string;
  postDate: string;
  platform: string;
  sentiment: string;
  grade: string;
  gradeColorClass: string;
  postText: string;
  reactions: ReactionItem[];
  insights: InsightItem[];
}

// Utility Functions

/**
 * Get grade and color class from content score
 */
export const getGradeFromScore = (score: number | null | undefined): { grade: string; colorClass: string } => {
  if (score === null || score === undefined) {
    return {
      grade: "N/A",
      colorClass: "p-1 bg-primary/5 text-primary/70 border-primary/50",
    };
  }

  if (score >= 90)
    return {
      grade: "A+",
      colorClass: "bg-success/10 text-success border-success",
    };
  if (score >= 80)
    return {
      grade: "A",
      colorClass: "bg-success/10 text-success border-success",
    };
  if (score >= 70)
    return {
      grade: "B+",
      colorClass: "bg-yellow-500/10 text-yellow-500 border-yellow-500",
    };
  if (score >= 60)
    return {
      grade: "B",
      colorClass: "bg-yellow-500/10 text-yellow-500 border-yellow-500",
    };
  if (score >= 50)
    return {
      grade: "C",
      colorClass: "bg-orange-500/10 text-orange-500 border-orange-500",
    };
  return {
    grade: "D",
    colorClass: "bg-destructive/10 text-destructive border-destructive",
  };
};

/**
 * Get sentiment display text
 */
export const getSentimentDisplay = (sentiment: string | null | undefined): string => {
  if (!sentiment) return "Neutral";

  const sentimentLower = sentiment.toLowerCase();
  if (sentimentLower.includes("strong") && sentimentLower.includes("positive")) return "Strongly Positive";
  if (sentimentLower.includes("positive")) return "Positive";
  if (sentimentLower.includes("strong") && sentimentLower.includes("negative")) return "Strongly Negative";
  if (sentimentLower.includes("negative")) return "Negative";
  return "Neutral";
};

/**
 * Format post date for display
 */
export const formatPostDate = (dateString: string | null | undefined): string => {
  if (!dateString) return "N/A";

  const date = new Date(ensureUtcTimestamp(dateString));
  if (isNaN(date.getTime())) return "Invalid Date";

  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

/**
 * Parse image URL from JSON string or return as-is
 */
export const parseImageUrl = (imageUrl: string | null | undefined): string => {
  if (!imageUrl) return "";

  try {
    const parsed = JSON.parse(imageUrl);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed[0];
    }
    return "";
  } catch {
    return imageUrl;
  }
};

/**
 * Determine post type from analytics data
 */
export const getPostType = (analytics: ContentHubAnalytics): string => {
  if (analytics.contentType) return analytics.contentType;
  if (analytics.videoUrl) return "Video";
  if (analytics.imageUrl) return "Photo";
  return "Text";
};

/**
 * Get platform name from platform type
 */
export const getPlatformName = (platformType: number): string => {
  switch (platformType) {
    case PlatformType.Facebook:
      return "Facebook";
    case PlatformType.Instagram:
      return "Instagram";
    case PlatformType.TikTok:
      return "TikTok";
    default:
      return "Unknown";
  }
};

/**
 * Get analytics ID based on platform type
 */
export const getAnalyticsId = (analytics: ContentHubAnalytics): number => {
  if (analytics.platformType === PlatformType.Instagram) {
    return analytics.instagramContentAnalyticsId ?? 0;
  }
  return analytics.facebookContentAnalyticsId ?? 0;
};

/**
 * Safe number accessor with fallback
 */
export const safeNumber = (value: number | null | undefined, fallback: number = 0): number => {
  return value ?? fallback;
};

/**
 * Safe string accessor with fallback
 */
export const safeString = (value: string | null | undefined, fallback: string = ""): string => {
  return value ?? fallback;
};

/**
 * Format large numbers with K/M suffix
 */
export const formatCompactNumber = (value: number | null | undefined): string => {
  const num = safeNumber(value);

  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  }
  return num.toString();
};

/**
 * Format percentage value
 */
export const formatPercentage = (value: number | null | undefined, decimals: number = 2): string => {
  const num = safeNumber(value);
  return `${num.toFixed(decimals)}%`;
};
