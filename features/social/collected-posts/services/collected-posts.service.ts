import { api } from "@/services/api";
import {
  CollectedBrandData,
  CollectedBrandDataResponse,
  FacebookCommentsResponse,
  FacebookPost,
  InstagramCommentsResponse,
  InstagramPost,
  PaginatedRequest,
  PaginatedResponse,
  PaginationInfo,
  PostTrainingEligibilityPayload,
  TikTokCommentsResponse,
  TikTokPost,
} from "../types";

export type PageDataPlatform = "facebook" | "instagram" | "tiktok";

export interface PageDataArgs {
  userPageTokenId: number;
  platform: PageDataPlatform;
}

// Helper function to parse pagination header
const parsePaginationHeader = (headerValue: string | null): PaginationInfo | null => {
  if (!headerValue) return null;

  try {
    return JSON.parse(headerValue);
  } catch (error) {
    console.error("Failed to parse pagination header:", error);
    return null;
  }
};

// Instagram Posts - Get collected Instagram posts with pagination
export const getInstagramPosts = async (params: PaginatedRequest): Promise<PaginatedResponse<InstagramPost>> => {
  const response = await api.get("/UserDataCollection/InstagramMedia", {
    params: {
      PageNumber: params.pageNumber,
      PageSize: params.pageSize,
      UserPageTokenId: params.userPageTokenId,
    },
  });

  const paginationHeader = response.headers["pagination"];
  const paginationInfo = parsePaginationHeader(paginationHeader);

  // If no pagination header, create default pagination info
  const defaultPagination: PaginationInfo = {
    currentPage: params.pageNumber,
    itemsPerPage: params.pageSize,
    totalItems: Array.isArray(response.data) ? response.data.length : 0,
    totalPages: 1,
  };

  return {
    data: response.data || [],
    pagination: paginationInfo || defaultPagination,
  };
};

// Instagram Comments - Get comments for a specific Instagram post
export const getInstagramComments = async (instagramPostDataId: number): Promise<InstagramCommentsResponse> => {
  const response = await api.get("/UserDataCollection/InstagramCommentsByInstagramPostDataId", {
    params: {
      Id: instagramPostDataId,
    },
  });
  return response.data;
};

export const deleteInstagramPost = async (instagramPostDataId: number): Promise<void> => {
  await api.delete(`/UserDataCollection/InstagramMedia/${instagramPostDataId}`);
};

// Facebook Posts - Get collected Facebook posts with pagination
export const getFacebookPosts = async (params: PaginatedRequest): Promise<PaginatedResponse<FacebookPost>> => {
  const response = await api.get("/UserDataCollection/FacebookPost", {
    params: {
      PageNumber: params.pageNumber,
      PageSize: params.pageSize,
      UserPageTokenId: params.userPageTokenId,
    },
  });

  const paginationHeader = response.headers["pagination"];
  const paginationInfo = parsePaginationHeader(paginationHeader);

  // If no pagination header, create default pagination info
  const defaultPagination: PaginationInfo = {
    currentPage: params.pageNumber,
    itemsPerPage: params.pageSize,
    totalItems: Array.isArray(response.data) ? response.data.length : 0,
    totalPages: 1,
  };

  return {
    data: response.data || [],
    pagination: paginationInfo || defaultPagination,
  };
};

// Facebook Comments - Get comments for a specific Facebook post
export const getFacebookComments = async (facebookPostDataId: number): Promise<FacebookCommentsResponse> => {
  const response = await api.get("/UserDataCollection/FacebookCommentsByFacebookPostDataId", {
    params: {
      Id: facebookPostDataId,
    },
  });
  return response.data;
};

export const deleteFacebookPost = async (facebookPostDataId: number): Promise<void> => {
  await api.delete(`/UserDataCollection/FacebookPost/${facebookPostDataId}`);
};

// TikTok Posts - Get collected TikTok posts with pagination
export const getTikTokPosts = async (params: PaginatedRequest): Promise<PaginatedResponse<TikTokPost>> => {
  const response = await api.get("/UserDataCollection/TikTokPost", {
    params: {
      PageNumber: params.pageNumber,
      PageSize: params.pageSize,
      UserTikTokTokenId: params.userPageTokenId,
    },
  });

  const paginationHeader = response.headers["pagination"];
  const paginationInfo = parsePaginationHeader(paginationHeader);

  const defaultPagination: PaginationInfo = {
    currentPage: params.pageNumber,
    itemsPerPage: params.pageSize,
    totalItems: Array.isArray(response.data) ? response.data.length : 0,
    totalPages: 1,
  };

  return {
    data: response.data || [],
    pagination: paginationInfo || defaultPagination,
  };
};

// TikTok Comments - Get comments for a specific TikTok post
export const getTikTokComments = async (tikTokPostDataId: number): Promise<TikTokCommentsResponse> => {
  const response = await api.get("/UserDataCollection/TikTokCommentsByTikTokPostDataId", {
    params: {
      Id: tikTokPostDataId,
    },
  });
  return response.data;
};

export const deleteTikTokPost = async (tikTokPostDataId: number): Promise<void> => {
  await api.delete(`/UserDataCollection/TikTokPost/${tikTokPostDataId}`);
};

export const collectBrandData = async (brandId: number): Promise<void> => {
  await api.post("/UserDataCollection/collect-brand-data", { brandId });
};

export const getCollectedBrandData = async (brandId: number): Promise<CollectedBrandDataResponse> => {
  const response = await api.get(`/UserDataCollection/collected-brand-data?brandId=${brandId}`);
  return response.data;
};

export const postTrainingEligibility = async (payload: PostTrainingEligibilityPayload): Promise<void> => {
  await api.patch("/UserDataCollection/bulk/training-eligibility", payload);
};

export const analyzeBrandData = async (brandId: number): Promise<void> => {
  await api.post("/UserDataCollection/analyze-brand-data", { brandId });
};

export const collectPageData = async ({ userPageTokenId, platform }: PageDataArgs): Promise<void> => {
  await api.post("/UserPageDataCollection/collect-page-data", { userPageTokenId, platform });
};

export const getCollectedPageData = async ({
  userPageTokenId,
  platform,
}: PageDataArgs): Promise<CollectedBrandData> => {
  const response = await api.get("/UserPageDataCollection/collected-page-data", {
    params: { UserPageTokenId: userPageTokenId, Platform: platform },
  });
  return response.data;
};

export const analyzePageData = async ({ userPageTokenId, platform }: PageDataArgs): Promise<void> => {
  await api.post("/UserPageDataCollection/analyze-page-data", { userPageTokenId, platform });
};
