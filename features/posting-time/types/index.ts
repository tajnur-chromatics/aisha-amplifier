/**
 * Posting Time Types
 * Types for AI-recommended optimal posting times
 */

/**
 * Response from GET /api/PostingTime
 * Represents an AI-recommended posting time slot
 */
export interface PostingTimeResponse {
  postingTimeId: number;
  userPageTokenId: number;
  pageName: string;
  instagramUserName: string;
  userId: number;
  /** Day of week: 0=Sunday, 1=Monday, ... 6=Saturday */
  dayOfWeek: number;
  /** Hour in UTC (0-23) */
  hourUtc: number;
  /** Confidence score (0.0 - 1.0) */
  confidence: number;
}

/**
 * Request for POST /api/PostingTime/upsert
 * Ensures posting time data exists for an account
 */
export interface UpsertPostingTimeRequest {
  userPageTokenId: number;
}

/**
 * Query parameters for GET /api/PostingTime
 */
export interface GetPostingTimesParams {
  UserPageTokenId?: number;
  PageNumber?: number;
  PageSize?: number;
}
