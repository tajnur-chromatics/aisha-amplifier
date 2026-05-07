import { api } from "@/services/api";
import {
  UserCommentsParams,
  UserCommentsResponse,
  PaginatedUserCommentsResponse,
  PaginationInfo,
} from "../types";

// Helper function to parse pagination header
const parsePaginationHeader = (
  headerValue: string | null
): PaginationInfo | null => {
  if (!headerValue) return null;

  try {
    return JSON.parse(headerValue);
  } catch (error) {
    console.error("Failed to parse pagination header:", error);
    return null;
  }
};

// Get user comments for an AI generated post with pagination
export const getUserComments = async (
  params: UserCommentsParams
): Promise<PaginatedUserCommentsResponse> => {
  const response = await api.get<UserCommentsResponse>(
    "/UserCommentOnSocial",
    {
      params: {
        PageSize: params.PageSize || 50,
        PageNumber: params.PageNumber || 1,
        AiGeneratedPostId: params.AiGeneratedPostId,
        customGeneratorPublishSchedulerId: params.customGeneratorPublishSchedulerId,
      },
    }
  );

  const paginationHeader = response.headers["pagination"];
  const paginationInfo = parsePaginationHeader(paginationHeader);

  // If no pagination header, create default pagination info
  const defaultPagination: PaginationInfo = {
    currentPage: params.PageNumber || 1,
    itemsPerPage: params.PageSize || 50,
    totalItems: Array.isArray(response.data) ? response.data.length : 0,
    totalPages: 1,
  };

  return {
    data: response.data || [],
    pagination: paginationInfo || defaultPagination,
  };
};

// Mark a comment as reviewed critical
export const markCommentReviewedCritical = async (
  commentId: number,
  isReviewedCritical: boolean
): Promise<void> => {
  await api.put(`/UserCommentOnSocial/${commentId}/reviewed-critical`, {
    isReviewedCritical,
  });
};
