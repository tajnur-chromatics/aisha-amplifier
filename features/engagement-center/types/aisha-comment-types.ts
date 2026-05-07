import { AiGeneratedPost } from "@/features/ai-generated-posts/types";

// =============================================
// Platform & Sentiment
// =============================================

export type Platform = "instagram" | "facebook" | "tiktok" | "x" | "youtube";
export type APIPlatform = "Instagram" | "Facebook" | "TikTok" | "X" | "YouTube";

export type APISentimentResponse =
  | "strongly positive"
  | "positive"
  | "mixed"
  | "neutral"
  | "negative"
  | "strongly negative"
  | "Praise"
  | "Unknown"
  | null;

export type APISentimentParam =
  | "strongly positive"
  | "positive"
  | "neutral"
  | "mixed"
  | "negative"
  | "strongly negative"
  | "Praise"
  | "Unknown";

// =============================================
// Reply Status
// =============================================

export enum ReplyStatus {
  // Agent pipeline states
  CommentReceived = 0,
  Processing = 1,
  Analyzing = 2,
  Reasoned = 3,
  StrategyDecided = 4,

  // Terminal states
  ReplyGenerating = 10,
  AiReplyGenerated = 11,
  Scheduled = 12,
  ReplyPublished = 13,
  ReplyPublishFailed = 14,
  ReplyDeleted = 15,

  // User override states
  ReplyEdited = 20,
  ReplyNotGenerated = 21,

  // Agent decision states
  Escalated = 30,
  Ignored = 31,
  Deferred = 32,

  // Error state
  AgentFailed = 99,
}

export enum ReplyAuthorType {
  User = 1,
  AI = 2,
}

export enum AgentStrategy {
  None = 0,
  AutoReply = 1,
  Escalate = 2,
  Ignore = 3,
  Defer = 4,
}

export const ReplyStatusDisplayNames: Record<ReplyStatus, string> = {
  [ReplyStatus.CommentReceived]: "Comment Received",
  [ReplyStatus.Processing]: "Processing",
  [ReplyStatus.Analyzing]: "Analyzing",
  [ReplyStatus.Reasoned]: "Reasoned",
  [ReplyStatus.StrategyDecided]: "Strategy Decided",
  [ReplyStatus.ReplyGenerating]: "Reply Generating",
  [ReplyStatus.AiReplyGenerated]: "AI Reply Generated",
  [ReplyStatus.Scheduled]: "Scheduled",
  [ReplyStatus.ReplyPublished]: "Reply Published",
  [ReplyStatus.ReplyPublishFailed]: "Reply Publish Failed",
  [ReplyStatus.ReplyDeleted]: "Reply Deleted",
  [ReplyStatus.ReplyEdited]: "Reply Edited",
  [ReplyStatus.ReplyNotGenerated]: "Reply Not Generated",
  [ReplyStatus.Escalated]: "Escalated",
  [ReplyStatus.Ignored]: "Ignored",
  [ReplyStatus.Deferred]: "Deferred",
  [ReplyStatus.AgentFailed]: "Agent Failed",
};

// =============================================
// AishaComment - API Response
// =============================================

export interface UserCommentOnSocialAPI {
  bentoCommentId: number;
  commentId: string;
  parentCommentId: string | null;
  isOwnAccountReply: boolean;
  platform: APIPlatform;
  postId: string;
  originalPost: string;
  commentText: string;
  commentImageUrl: string | null;
  commentVideoUrl: string | null;
  commentedByUsername: string;
  commentedByUserId: string;
  commentedOnUtc: string;
  score: number | null;
  aiInsight: string | null;
  reasoning: string | null;
  reply: string;
  replyAuthorType: number;
  replyGeneratedOn: string | null;
  replyScheduledToPublishDateTimeUtc: string | null;
  isReplyPublished: boolean;
  replyStatus: ReplyStatus;
  isIgnored: boolean;
  isCritical: boolean;
  isReviewed: boolean;
  isRead: boolean;
  sentiment: APISentimentResponse;
  commentIntent: string | null;
  engagementWithPage: string | null;
  isPublishing: boolean;
  publishingStartedAt: string | null;
  postPlatformLink: string | null;
  isOrphanComment: boolean;
  userId: number;
  brandId: number;
  userPageTokenId: number;
  bentoSchedulerId: number;
  agentStrategy: AgentStrategy | null;
  matchedRule: string | null;
  riskLevel: string | null;
  threadTemperature: string | null;
  commenterProfile: string | null;
  agentProcessedAt: string | null;
  isParentCommentDeleted: boolean;
  commentDepth: number;
  children: UserCommentOnSocialAPI[] | null;
}

// =============================================
// AishaComment - API Request Params
// =============================================

export interface UserCommentOnSocialParams {
  BrandId?: number;
  UserPageTokenId?: number;
  PostId?: string;
  ParentId?: string;
  CommentedByUserId?: string;
  IsIgnored?: boolean;
  IsRead?: boolean;
  IsCritical?: boolean;
  IsReviewed?: boolean;
  ReplyStatus?: number;
  Platform?: string;
  Sentiment?: string;
  ContentType?: number;
  StartDate?: string;
  EndDate?: string;
  PageNumber?: number;
  PageSize?: number;
}

// =============================================
// Pagination
// =============================================

export interface PaginationInfo {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedUserCommentsResponse {
  data: UserCommentOnSocialAPI[];
  pagination: PaginationInfo;
}

// =============================================
// Comment Counts (from /BentoComment/count)
// =============================================

export interface CommentCountResponse {
  replyNotGeneratedCount: number;
  aiReplyGeneratedCount: number;
  replyEditedCount: number;
  replyPublishedCount: number;
  replyPublishFailedCount: number;
  replyDeletedCount: number;
  criticalCount: number;
  reviewedCount: number;
  unreadCount: number;
  readCount: number;
  allCount: number;
  escalatedCount?: number; // Optional for backward compatibility, will be populated in future API versions
}

// =============================================
// Extended Types (UI-specific)
// =============================================

export interface CommentWithPost extends UserCommentOnSocialAPI {
  postData?: AiGeneratedPost | null;
}

export interface PaginatedCommentsWithPostResponse {
  data: CommentWithPost[];
  pagination: PaginationInfo;
}

// =============================================
// Interaction History
// =============================================

// Same shape as UserCommentOnSocialAPI — the endpoint returns BentoComment items
export type InteractionHistoryItem = UserCommentOnSocialAPI;

export interface InteractionHistoryParams {
  CommentedByUserId: string;
  UserPageTokenId: number;
  PageNumber?: number;
  PageSize?: number;
}

export interface PaginatedInteractionHistoryResponse {
  data: InteractionHistoryItem[];
  pagination: PaginationInfo;
}

// =============================================
// Create/Update Payload
// =============================================

export interface CreateOrUpdateCommentPayload {
  bentoCommentId?: number;
  commentId: string;
  parentCommentId: string | null;
  isOwnAccountReply: boolean;
  platform: string;
  postId: string;
  originalPost: string;
  commentText: string;
  commentImageUrl: string | null;
  commentVideoUrl: string | null;
  commentedByUsername: string;
  commentedByUserId: string;
  commentedOnUtc: string;
  score: number | null;
  aiInsight: string | null;
  reasoning: string | null;
  reply: string;
  replyAuthorType: number;
  replyGeneratedOn: string | null;
  replyScheduledToPublishDateTimeUtc: string | null;
  isReplyPublished: boolean;
  replyStatus: number;
  isIgnored: boolean;
  isCritical: boolean;
  isReviewed: boolean;
  isRead: boolean;
  sentiment: string | null;
  commentIntent: string | null;
  engagementWithPage: string | null;
  isPublishing: boolean;
  publishingStartedAt: string | null;
  postPlatformLink: string | null;
  isOrphanComment: boolean;
  userId: number;
  brandId: number;
  userPageTokenId: number;
  bentoSchedulerId: number;
  agentStrategy: AgentStrategy | null;
  matchedRule: string | null;
  riskLevel: string | null;
  threadTemperature: string | null;
  commenterProfile: string | null;
  agentProcessedAt: string | null;
  isParentCommentDeleted: boolean;
  commentDepth: number;
}

// =============================================
// UI Filter Types
// =============================================

export type SortOption = "newest" | "oldest" | "most-engaged";
export type DateFilterOption = "all-time" | "today" | "last-week" | "last-month" | "custom";
export type StatusFilter = "Unread" | "Awaiting" | "AI replied" | "Done" | "Escalated";

export interface CustomDateRange {
  startDate: string | null;
  endDate: string | null;
}

export interface FilterState {
  platform: APIPlatform | null;
  profiles: string[];
  sentiment: APISentimentParam | null;
  status: StatusFilter | null;
  contentType: number | null;
  dateRange: DateFilterOption;
  customDateRange: CustomDateRange;
}
