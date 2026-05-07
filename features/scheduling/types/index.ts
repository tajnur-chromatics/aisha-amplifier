// Platform and Post Type Literals
export type PlatformType = "instagram" | "facebook" | "tiktok";
export type PostType = "Image" | "Post" | "Reel";

/**
 * Post preview data returned with scheduled posts list
 */
export interface PostPreview {
  type: PostType;
  title?: string;
  caption?: string;
  content?: string;
  imageUrl?: string;
  imageUrls?: string | null;
  videoUrl?: string | null;
  thumbnailUrl?: string;
}

/**
 * Base schedule entity (used for create/update operations)
 */
export interface Schedule {
  customGeneratorPublishSchedulerId: number;
  whenToPublish: string; // UTC ISO string
  platformToPublish: PlatformType;
  typeOfPost: PostType;
  aiGeneratedPostId: number | null;
  customImageGeneratorId: number | null;
  customPostGeneratorId: number | null;
  customReelGeneratorId: number | null;
  platformAccountName: string;
  userPageTokenId: number | null;
  userTikTokTokenId: number | null;
  isPublished: boolean;
  publishedOn: string | null; // UTC ISO string
  appUserId?: number;
}

/**
 * Schedule list item with post preview (returned from GET endpoint)
 */
export interface ScheduleListItem extends Omit<Schedule, 'customGeneratorPublishSchedulerId'> {
  customGeneratorPublishSchedulerId: number;
  post: PostPreview;
}

/**
 * Request payload for creating a new scheduled post
 */
export interface CreateScheduleRequest {
  whenToPublish: string; // UTC ISO string
  platformToPublish: PlatformType;
  typeOfPost: PostType;
  customImageGeneratorId?: number;
  customPostGeneratorId?: number;
  customReelGeneratorId?: number;
  userPageTokenId?: number;
  userTikTokTokenId?: number;
}

/**
 * Request payload for updating an existing scheduled post
 * Unified structure for all post types including AI-generated posts
 * Only include the relevant generator ID and token ID for the post type
 */
export interface UpdateScheduleRequest {
  customGeneratorPublishSchedulerId: number;
  whenToPublish: string;
  platformToPublish: string;
  typeOfPost: string;
  customImageGeneratorId?: number;
  customPostGeneratorId?: number;
  customReelGeneratorId?: number;
  aiGeneratedPostId?: number;
  isPublished?: boolean;
  publishedOn?: string | null;
  appUserId?: number;
  userPageTokenId?: number;
  userTikTokTokenId?: number;
}

/**
 * Standard API response for create/update operations
 */
export interface ScheduleResponse {
  id: number;
  data: Schedule | null;
  isSuccess: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

/**
 * Query parameters for fetching scheduled posts
 */
export interface GetSchedulesParams {
  Platform?: PlatformType;
  IsPublished?: boolean;
  UserPageTokenId?: number;
  /** Start of date range filter (ISO string) - filters posts scheduled on or after this date */
  WhenToPublishStart?: string;
  /** End of date range filter (ISO string) - filters posts scheduled on or before this date */
  WhenToPublishEnd?: string;
  /** Page number for pagination (1-indexed) */
  PageNumber?: number;
  /** Number of items per page */
  PageSize?: number;
  /** Filter by custom image generator ID */
  CustomImageGeneratorId?: number;
  /** Filter by custom reel generator ID */
  CustomReelGeneratorId?: number;
  /** Filter by custom post generator ID */
  CustomPostGeneratorId?: number;
  /** Filter by AI generated post ID */
  AiGeneratedPostId?: number;
}

/**
 * Helper type for form data validation
 */
export interface ScheduleFormData {
  whenToPublish: Date;
  platformToPublish: PlatformType;
  typeOfPost: PostType;
  generatorId: number;
  tokenId: number;
}

/**
 * Request payload for updating custom post generator caption
 */
export interface UpdateCustomPostCaptionRequest {
  customPostGeneratorId: number;
  generatedContent: string;
}

/**
 * Request payload for updating custom image generator caption
 */
export interface UpdateCustomImageCaptionRequest {
  customImageGeneratorId: number;
  caption: string;
}

/**
 * Request payload for updating custom reel generator caption
 */
export interface UpdateCustomReelCaptionRequest {
  customReelGeneratorId: number;
  caption: string;
}

/**
 * Response from caption update operations
 */
export interface UpdateCaptionResponse {
  isSuccess: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

/**
 * Platform selection with account/token mapping for multi-platform scheduling
 */
export interface PlatformSelection {
  platform: PlatformType;
  userPageTokenId?: number; // For Instagram/Facebook
  userTikTokTokenId?: number; // For TikTok
}

/**
 * Result of scheduling to a single platform
 */
export interface PlatformScheduleResult {
  platform: PlatformType;
  accountName: string;
  success: boolean;
  error?: string;
  scheduleId?: number;
}

/**
 * Aggregated results from multi-platform scheduling
 */
export interface MultiPlatformScheduleResults {
  results: PlatformScheduleResult[];
  successCount: number;
  failureCount: number;
  allSucceeded: boolean;
}
