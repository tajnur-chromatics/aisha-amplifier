export interface ErroredAdvancedContentRequest {
  advanceContentCreationRequestId: number;
  requestId: string;
  userId: number;
  userEmail: string;
  targetDate: string;
  contentType: string;
  contentSubType: string;
  postType: string;
  platform: string;
  previousPosts: string;
  todaysPlan: string;
  webhookReturnUrl: string;
  targetAudience: string;
  referenceImageUrls: string;
  referenceImagePreference: string;
  referenceImageUsageNote: string;
  strictlyFollowReferenceImages: boolean;
  status: string;
  error: string;
  isHangfireProcessing: boolean;
  hangfireProcessingStartedAt: string;
  userPageTokenId: number;
  createdAt: string;
}

export interface ErroredAdvancedContentRequestsParams {
  UserId?: number;
  Platform?: string;
  Email?: string;
  StartDate?: string;
  EndDate?: string;
  PageNumber: number;
  PageSize: number;
}

export interface ErroredAdvancedContentRequestsPagination {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}
