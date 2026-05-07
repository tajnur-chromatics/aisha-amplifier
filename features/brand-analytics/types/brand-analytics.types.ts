// --- Period ---

export type AnalyticsPeriod = "7d" | "30d" | "90d" | "12m" | "all";

// --- Shared ---

export interface TrendPoint {
  date: string;
  value: number;
}

// --- Platform Level ---

export interface TopPost {
  postId: string;
  caption: string;
  mediaUrl: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL";
  permalink: string;
  postedOn: string;
  likes: number;
  comments: number;
  shares: number;
  totalEngagement: number;
}

export interface ContentTypeBreakdownItem {
  contentType: string;
  postCount: number;
  avgEngagement: number;
  percentOfTotal: number;
}

export interface PlatformAnalytics {
  platform: string;
  pageName: string;
  pageId: string;
  followerCount: number | null;
  mediaCount: number | null;
  totalReach: number | null;
  totalImpressions: number | null;
  profileViews: number | null;
  websiteClicks: number | null;
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  avgLikesPerPost: number;
  avgCommentsPerPost: number;
  engagementRate: number;
  topPosts: TopPost[];
  followerTrend: TrendPoint[];
  reachTrend: TrendPoint[];
  engagementTrend: TrendPoint[];
  contentTypeBreakdown: ContentTypeBreakdownItem[];
  insightsFetchFailed: boolean;
  insightsError: string | null;
}

// --- Combined ---

export interface CombinedAnalytics {
  totalFollowers: number;
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  totalReach: number | null;
  totalImpressions: number | null;
  overallEngagementRate: number;
  connectedPlatforms: number;
}

// --- Content Stats ---

export interface ContentStats {
  totalGenerated: number;
  totalPublished: number;
  totalScheduled: number;
  totalDraft: number;
  totalFailed: number;
  imagesGenerated: number;
  videosGenerated: number;
  textOnlyGenerated: number;
  generatedTrend: TrendPoint[];
  publishedTrend: TrendPoint[];
}

// --- Health Score ---

export type HealthGrade = "Excellent" | "Good" | "Fair" | "Needs Work";
export type TrendDirection = "up" | "down" | "stable";

export interface HealthScore {
  score: number;
  grade: HealthGrade;
  trendDirection: TrendDirection;
  growthScore: number;
  engagementScore: number;
  consistencyScore: number;
  responsivenessScore: number;
  contentQualityScore: number;
}

// --- Engagement Trend ---

export type EngagementVerdict = "rising" | "declining" | "stable" | "insufficient_data";

export interface PeriodStats {
  from: string;
  to: string;
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  totalEngagement: number;
  avgEngagementPerPost: number;
  totalReach: number | null;
  engagementRate: number;
}

export interface PlatformTrendItem {
  platform: string;
  pageName: string;
  verdict: "rising" | "declining" | "stable";
  engagementChangePercent: number;
  avgEngagementCurrent: number;
  avgEngagementPrevious: number;
}

export interface EngagementTrend {
  verdict: EngagementVerdict;
  summary: string;
  currentPeriod: PeriodStats;
  previousPeriod: PeriodStats;
  likesChangePercent: number;
  commentsChangePercent: number;
  engagementChangePercent: number;
  reachChangePercent: number | null;
  postFrequencyChangePercent: number;
  platformTrends: PlatformTrendItem[];
  bestDay: TrendPoint;
  worstDay: TrendPoint;
}

// --- Single Brand Response ---

export interface BrandAnalyticsResponse {
  brandId: number;
  brandName: string;
  period: string;
  platforms: PlatformAnalytics[];
  combined: CombinedAnalytics;
  contentStats: ContentStats;
  healthScore: HealthScore;
  engagementTrend: EngagementTrend;
}

// --- All Brands Response ---

export interface BrandSummary {
  brandId: number;
  brandName: string;
  followerCount: number;
  engagementRate: number;
  contentGenerated: number;
  contentPublished: number;
  healthScore: number;
  trendDirection: TrendDirection;
  connectedPlatforms: number;
}

export interface AllBrandsAnalyticsResponse {
  totalBrands: number;
  totalConnectedPages: number;
  combined: CombinedAnalytics;
  contentStats: ContentStats;
  brands: BrandSummary[];
}
