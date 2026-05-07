export interface AiGeneratedPost {
  aiGeneratedPostId: number;
  requestId: string;
  userPostPreferenceId: number;
  content: string;
  mediaUrlsJson: string;
  platform: string;
  generatedOnUtc: string;
  publishAtUtc: string;
  publishedOnUtc: string;
  userPageTokenId: number;
  plublishedPostUinqueId: string;
  plublishedPostLink: string;
  status: number;
  sentimentAnalysisJson?: string;
  commentCount: number;
  criticalCommentCount: number;
  // Moderation
  moderationStatus?: number; // 0=Pending, 1=Approved, 2=Flagged, 3=Rejected
}

export interface SentimentAnalysis {
  probable_engagement: string;
  trend_prediction_score: number;
  best_posting_time: string[];
  audience: {
    location_preference: string[];
    age_range: string;
    gender_focus: string[];
  };
}

export interface AiGeneratedPostsParams {
  Platform?: string;
  Published?: boolean;
  PublishAtUtcStart?: string;
  PublishAtUtcEnd?: string;
  GeneratedOnUtcStart?: string;
  GeneratedOnUtcEnd?: string;
  UserPageTokenId?: number;
}

export interface PaginationHeader {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface UpdateAiGeneratedPostRequest {
  aiGeneratedPostId: number;
  content: string;
  mediaUrlsJson: string;
  publishAtUtc: string;
  moderationStatus?: number; // 0=Pending, 1=Approved, 2=Flagged, 3=Rejected
  status?: number; // 0=Draft, 1=Scheduled, 2=Published, 3=Failed, 4=Cancelled
}

export type AiGeneratedPostsResponse = AiGeneratedPost[];

export enum PostStatus {
  Draft = 0,
  Scheduled = 1,
  Published = 2,
  Failed = 3,
  Cancelled = 4,
}

export enum ModerationStatus {
  Pending = 0,
  Approved = 1,
  Flagged = 2,
  Rejected = 3,
}

export enum Platform {
  Facebook = "Facebook",
  Instagram = "Instagram",
  Twitter = "Twitter",
  LinkedIn = "LinkedIn",
}

export interface AiGeneratedPostsApiResponse {
  data: AiGeneratedPostsResponse;
  pagination: PaginationHeader;
}