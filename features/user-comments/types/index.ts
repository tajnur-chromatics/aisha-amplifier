// User Comment on Social Types
export interface UserCommentOnSocial {
  userCommentOnSocialId: number;
  platformCommentId: string;
  commentText: string;
  commentImageUrl: string;
  commentVideoUrl: string;
  commentedByUsername: string;
  commentedByUserId: string;
  commentedOnUtc: string;
  aiGeneratedReply: string;
  replyGeneratedOn: string;
  replyScheduledToPublishDateTimeUtc: string | null;
  isReplyPublished: boolean; // Corrected spelling to match API response
  platform: string;
  socialAccountId: string;
  aiGeneratedPostId: number;
  oldReply: string | null;
  isLiked: boolean;
  isRead: boolean;
  isCritical: boolean;
  isReviewedCritical: boolean;
  sentiment: string | null;
}

// Request Parameters
export interface UserCommentsParams {
  PageSize?: number;
  PageNumber?: number;
  AiGeneratedPostId?: number;
  customGeneratorPublishSchedulerId?: number;
}

// Pagination metadata
export interface PaginationInfo {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

// Paginated response
export interface PaginatedUserCommentsResponse {
  data: UserCommentOnSocial[];
  pagination: PaginationInfo;
}

// API Response type
export type UserCommentsResponse = UserCommentOnSocial[];

/**
 * Generator IDs for different post types.
 * Used to identify which delete API to call for published posts.
 */
export interface GeneratorIds {
  aiGeneratedPostId: number | null;
  customPostGeneratorId: number | null;
  customImageGeneratorId: number | null;
  customReelGeneratorId: number | null;
  customGeneratorPublishSchedulerId: number | null;
}

/**
 * Helper to check if any generator ID exists
 */
export const hasAnyGeneratorId = (ids: GeneratorIds): boolean => {
  return !!(
    ids.aiGeneratedPostId ||
    ids.customPostGeneratorId ||
    ids.customImageGeneratorId ||
    ids.customReelGeneratorId
  );
};
