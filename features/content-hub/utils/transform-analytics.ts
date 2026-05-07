import { ChartLine, Eye, Heart, MessageCircle, Share2 } from "lucide-react";
import HeartDotIcon from "@/assets/icons/heart-dot";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import placeholderAnalytics from "@/assets/placeholders/placeholder-analytics.jpg";
import {
  ContentHubAnalytics,
  formatPostDate,
  getAnalyticsId,
  getGradeFromScore,
  getPostType,
  getSentimentDisplay,
  InsightItem,
  PerformanceMetrics,
  PlatformType,
  parseImageUrl,
  ReactionItem,
} from "@/features/content-hub/types/content-hub-analytics.types";

const DEFAULT_PAGE_IMAGE = placeholderAnalytics.src;

export interface CardData {
  id: number;
  platformType: PlatformType;
  postImage: string;
  videoUrl: string | null;
  pageImage: string;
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
  performanceMetrics: PerformanceMetrics[];
  postId: string | null;
  mediaId: string | null;
}

export function transformAnalyticsToCardData(analytics: ContentHubAnalytics): CardData {
  const { grade, colorClass } = getGradeFromScore(analytics.contentScore);

  const reactions: ReactionItem[] = [
    { icon: HeartDotIcon, count: analytics.likeCount ?? analytics.reactionCount ?? 0 },
    { icon: MessageCircle, count: analytics.commentCount ?? 0 },
    { icon: Share2, count: analytics.shareCount ?? 0 },
    { icon: Eye, count: analytics.viewCount ?? 0 },
  ];

  const insights: InsightItem[] = [
    { value: analytics.impressions ?? 0, label: "Net Impressions" },
    { value: analytics.engagementRate ? `${analytics.engagementRate}%` : "0%", label: "% Engagement" },
    { value: analytics.reactionCount ?? 0, label: "Reactions" },
    { value: analytics.totalReach ?? 0, label: "Total Reach" },
    { value: analytics.commentCount ?? 0, label: "Comments" },
    { value: analytics.shareCount ?? 0, label: "Shares" },
  ];

  const performanceMetrics: PerformanceMetrics[] = [
    { value: analytics.totalReach ?? 0, label: "Total Reach", icon: Eye },
    { value: analytics.impressions ?? 0, label: "Total Impressions", icon: ChartLine },
    { value: analytics.engagementRate?.toFixed(2) ?? 0, label: "Engagement Rate", icon: Heart },
    { value: analytics.contentScore ?? 0, label: "Content Score", icon: SparkleCluster },
  ];

  return {
    id: getAnalyticsId(analytics),
    platformType: analytics.platformType as PlatformType,
    postImage: parseImageUrl(analytics.imageUrl ?? analytics.thumbnailUrl),
    videoUrl: analytics.videoUrl,
    pageImage: analytics.pageProfilePicUrl ?? analytics.accountProfilePicUrl ?? DEFAULT_PAGE_IMAGE,
    pageName: analytics.pageName ?? analytics.accountName ?? "Unknown",
    postType: getPostType(analytics),
    postDate: formatPostDate(analytics.postedOn),
    platform: analytics.platform ?? "",
    sentiment: getSentimentDisplay(analytics.sentiment),
    grade,
    gradeColorClass: colorClass,
    postText: analytics.content ?? "",
    reactions,
    insights,
    performanceMetrics,
    postId: analytics.postId,
    mediaId: analytics.mediaId,
  };
}
