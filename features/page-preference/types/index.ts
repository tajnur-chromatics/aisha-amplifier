export interface PagePreference {
  pagePreferenceId: number;
  language: string;
  mainContent: string;
  subContents: string;
  postTypes: string;
  targetAudience: string;
  referenceImageUrls: string | null;
  referenceImagePreference: number;
  referenceImageUsageNote: string | null;
  strictlyFollowReferenceImages: boolean;
  maxDailyPosts: number;
  userId: number;
  userPageTokenId: number;
  platformSpecificName: string | null;
  platform?: string;
}

export interface CreatePagePreferenceRequest {
  userPageTokenId: number;
  country: string;
  language: string;
  mainContent: string;
  subContents: string;
  postTypes: string;
  targetAudience: string;
  useEmojis: boolean;
  useHashtags: boolean;
  referenceImageUrls: string;
  referenceImagePreference: number;
  referenceImageUsageNote: string;
  strictlyFollowReferenceImages: boolean;
  maxDailyPosts: number;
  autonomyType: number;
}

export interface UpdatePagePreferenceRequest {
  pagePreferenceId: number;
  language: string;
  mainContent: string;
  subContents: string;
  postTypes: string;
  targetAudience: string;
  referenceImageUrls: string;
  referenceImagePreference: number;
  referenceImageUsageNote: string;
  strictlyFollowReferenceImages: boolean;
  maxDailyPosts: number;
  userId: number;
  userPageTokenId: number;
}

export interface CreatePagePreferenceResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export interface PagePreferencesParams {
  PageNumber?: number;
  PageSize?: number;
  brandId?: number;
}

export interface PaginationHeader {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}
