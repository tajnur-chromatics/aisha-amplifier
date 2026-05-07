// Instagram Types
export interface InstagramPost {
  instagramPostDataId: number;
  postId: string;
  mediaType: string;
  mediaUrl: string;
  caption: string | null;
  timestamp: string;
  permalink: string;
  generatedDescription: string | null;
  isTrainingEligible?: boolean;
  isTrained?: boolean;
  trainDateTime?: string | null;
}

export interface InstagramComment {
  instagramCommentDataId: number;
  commentId: string;
  commentData: string | null;
  commenterUsername: string | null;
  commenterUserId: string | null;
  timestamp: string;
}

// Facebook Types
export interface FacebookPost {
  facebookPostDataId: number;
  postId: string;
  message: string | null;
  type: string;
  createdTime: string;
  fullPicture: string;
  mediaItemsMetaData: string;
  link: string;
  permalinkUrl: string;
  generatedDescription: string | null;
  userPageTokenId: number;
  isTrainingEligible?: boolean;
  isTrained?: boolean;
  trainDateTime?: string | null;
}

export interface FacebookComment {
  facebookCommentDataId: number;
  commentId: string;
  commentData: string;
  commentedOn: string;
  commenterUsername: string;
  commenterUserId: string;
}

// TikTok Types
export interface TikTokPost {
  tikTokPostDataId: number;
  videoId: string;
  openId: string;
  title: string;
  description: string;
  duration: number;
  coverImageUrl: string;
  videoUrl: string;
  shareUrl: string;
  createTime: string;
  generatedDescription: string | null;
  isTrained: boolean;
  trainDateTime: string | null;
  userTikTokTokenId: number;
  isTrainingEligible?: boolean;
}

export interface TikTokComment {
  facebookCommentDataId: number;
  commentId: string;
  commentData: string;
  commentedOn: string;
  commenterUsername: string;
  commenterUserId: string;
}

// Request Types
export interface PaginatedRequest {
  pageNumber: number;
  pageSize: number;
  userPageTokenId: number;
}

// Pagination metadata from response headers
export interface PaginationInfo {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

// Paginated response with both data and pagination info
export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}

// API Response types (for raw API responses)
export type InstagramPostsResponse = InstagramPost[];
export type InstagramCommentsResponse = InstagramComment[];
export type FacebookPostsResponse = FacebookPost[];
export type FacebookCommentsResponse = FacebookComment[];
export type TikTokPostsResponse = TikTokPost[];
export type TikTokCommentsResponse = TikTokComment[];

interface CollectedBrandDataComment {
  id: number;
  content: string;
  commentedOn: string;
}

export interface CollectedBrandDataPost {
  platformId: number;
  platform: string;
  postId: string;
  content: string;
  mediaUrl: string;
  type: string;
  postedOn: string;
  permalink: string;
  comments: CollectedBrandDataComment[];
  isTrainingEligible?: boolean;
}

export interface CollectedBrandData {
  userPageTokenId: number;
  pageName: string;
  instagramUsername: string;
  platform: string;
  loginMethod: string;
  posts: CollectedBrandDataPost[];
}

export type CollectedBrandDataResponse = CollectedBrandData[];

export interface PostTrainingEligibilityData {
  platform: string;
  platformId: number;
  postId: string;
  isTrainingEligible: boolean;
}

export type PostTrainingEligibilityPayload = PostTrainingEligibilityData[];
