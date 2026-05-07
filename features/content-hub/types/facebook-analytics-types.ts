import { LucideIcon } from "lucide-react";
import noImagePlaceholder from "@/assets/placeholders/no-image.jpg";

// Query Parameters
export interface FacebookAnalyticsParams {
  UserPrompt?: string;
  Platform?: string;
  ContentType?: string;
  Sentiment?: string;
  PageNumber?: number;
  PageSize?: number;
}

export interface FacebookAnalyticsChartParams {
  HistoryType?: number;
}

// Pagination
export interface PaginationMetadata {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

// Main Facebook Analytics Entity
export interface FacebookAnalytics {
  facebookContentAnalyticsId: number;
  userPageTokenId: number;
  postId: string;
  pageName: string;
  imageUrl: string | null;
  videoUrl: string | null;
  platform: string;
  content: string;
  postedOn: string;
  contentType: string;
  viewCount: number | null;
  likeCount: number | null;
  commentCount: number | null;
  shareCount: number | null;
  reactionLike: number | null;
  reactionLove: number | null;
  reactionHaha: number | null;
  reactionWow: number | null;
  reactionSad: number | null;
  reactionAngry: number | null;
  reactionCare: number | null;
  reactionCount: number | null;
  engagementRate: number | null;
  totalReach: number | null;
  impressions: number | null;
  sentiment: string | null;
  contentScore: number | null;
  engagementReasoning: string | null;
  reachReasoning: string | null;
  impressionReasoning: string | null;
  sentimentReasoning: string | null;
  performanceReasoning: string | null;
  suggestedRevisedPost: string | null;
  suggestedHashtags: string | null;
  suggestedPostingTime: string | null;
}

// Chart Data
export interface FacebookAnalyticsChartData {
  viewCount: number;
  totalReactions: number;
  commentCount: number;
  shareCount: number;
  engagementRate: number;
  totalReach: number;
  impressions: number;
  sentiment: string;
  sentimentScore: number | null;
  contentScore: number;
}

// Response Types
export interface FacebookAnalyticsResponse {
  data: FacebookAnalytics[];
  pagination: PaginationMetadata;
}

export interface FacebookAnalyticsChartResponse {
  data: FacebookAnalyticsChartData[];
}

// History Type Enum (for chart data)
export enum HistoryType {
  Daily = 1,
  Weekly = 2,
  Monthly = 3,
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
export interface FeedFeatureCardData {
  id: number;
  postImage: string | null;
  pageImage: string | null;
  pageName: string;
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

// Utility function to get grade from content score
export const getGradeFromScore = (score: number | null): { grade: string; colorClass: string } => {
  if (score === null || score === undefined) {
    return { grade: "N/A", colorClass: "p-1 bg-primary/5 text-primary/70 border-primary/50 " };
  }

  if (score >= 90) return { grade: "A+", colorClass: "bg-success/10 text-success border-success" };
  if (score >= 80) return { grade: "A", colorClass: "bg-success/10 text-success border-success" };
  if (score >= 70) return { grade: "B+", colorClass: "bg-yellow-500/10 text-yellow-500 border-yellow-500" };
  if (score >= 60) return { grade: "B", colorClass: "bg-yellow-500/10 text-yellow-500 border-yellow-500" };
  if (score >= 50) return { grade: "C", colorClass: "bg-orange-500/10 text-orange-500 border-orange-500" };
  return { grade: "D", colorClass: "bg-destructive/10 text-destructive border-destructive" };
};

// Utility function to get sentiment display
export const getSentimentDisplay = (sentiment: string | null): string => {
  if (!sentiment) return "Neutral";

  const sentimentLower = sentiment.toLowerCase();
  if (sentimentLower.includes("strong") && sentimentLower.includes("positive")) return "Strongly Positive";
  if (sentimentLower.includes("positive")) return "Positive";
  if (sentimentLower.includes("strong") && sentimentLower.includes("negative")) return "Strongly Negative";
  if (sentimentLower.includes("negative")) return "Negative";
  return "Neutral";
};

// Utility function to format date
export const formatPostDate = (dateString: string): string => {
  const date = new Date(dateString);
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

// Utility function to parse image URL from JSON string
export const parseImageUrl = (imageUrl: string | null): string => {
  if (!imageUrl) return noImagePlaceholder.src;

  try {
    const parsed = JSON.parse(imageUrl);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed[0];
    }
    return imageUrl;
  } catch {
    return imageUrl;
  }
};

// Utility function to determine post type from content/platform
export const getPostType = (analytics: FacebookAnalytics): string => {
  if (analytics.videoUrl) return "Video";
  if (analytics.imageUrl) return "Photo";
  return "Text";
};
