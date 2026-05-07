import { api } from "@/services/api";
import {
  UserCommentOnSocialAPI,
  UserCommentOnSocialParams,
  PaginationInfo,
  PaginatedUserCommentsResponse,
  InteractionHistoryParams,
  InteractionHistoryItem,
  PaginatedInteractionHistoryResponse,
  CreateOrUpdateCommentPayload,
  CommentCountResponse,
} from "../types/aisha-comment-types";
import { buildPaginatedResponse } from "../utils/pagination-utils";

// =============================================
// AishaComment - CRUD
// =============================================

// GET /BentoComment
export const getComments = async (
  params?: UserCommentOnSocialParams
): Promise<PaginatedUserCommentsResponse> => {
  const pageNumber = params?.PageNumber || 1;
  const pageSize = params?.PageSize || 10;

  const response = await api.get<UserCommentOnSocialAPI[]>("/BentoComment", {
    params: { ...params, PageNumber: pageNumber, PageSize: pageSize },
  });

  return buildPaginatedResponse(
    response.data,
    response.headers["pagination"],
    pageNumber,
    pageSize
  );
};

// GET /BentoComment/{id}
export const getCommentById = async (
  id: number
): Promise<UserCommentOnSocialAPI> => {
  const response = await api.get<UserCommentOnSocialAPI>(
    `/BentoComment/${id}`
  );
  return response.data;
};

// POST /BentoComment
export const createComment = async (
  data: CreateOrUpdateCommentPayload
): Promise<CreateOrUpdateCommentPayload> => {
  const response = await api.post<CreateOrUpdateCommentPayload>(
    "/BentoComment",
    data
  );
  return response.data;
};

// PUT /BentoComment
export const updateComment = async (
  data: CreateOrUpdateCommentPayload
): Promise<CreateOrUpdateCommentPayload> => {
  const response = await api.put<CreateOrUpdateCommentPayload>(
    "/BentoComment",
    data
  );
  return response.data;
};

// =============================================
// AishaComment - Reply
// =============================================

// POST /BentoComment/{commentId}/reply
export const sendReply = async (
  commentId: number,
  reply: string
): Promise<void> => {
  await api.post(`/BentoComment/${commentId}/reply`, { reply });
};

// PUT /BentoComment/{commentId}/reply
export const updateReply = async (
  commentId: number,
  reply: string,
  regenerate: boolean = false
): Promise<void> => {
  await api.put(`/BentoComment/${commentId}/reply`, { reply, regenerate });
};

// PUT /BentoComment/{commentId}/regenerate-reply
export const regenerateReply = async (
  commentId: number
): Promise<string> => {
  const response = await api.put<string>(
    `/BentoComment/${commentId}/regenerate-reply`
  );
  return response.data;
};

// =============================================
// AishaComment - Status
// =============================================

// PUT /BentoComment/{commentId}/read
export const markAsRead = async (
  commentId: number,
  isRead: boolean
): Promise<void> => {
  await api.put(`/BentoComment/${commentId}/read`, { isRead });
};

// PUT /BentoComment/{commentId}/reviewed-critical
export const markAsReviewedCritical = async (
  commentId: number
): Promise<void> => {
  await api.put(`/BentoComment/${commentId}/reviewed-critical`, {
    isReviewedCritical: true,
  });
};

// =============================================
// AishaComment - Bulk Operations
// =============================================

// PUT /BentoComment/bulk/regenerate-reply
export const bulkRegenerateReplies = async (
  commentIds: number[]
): Promise<void> => {
  await api.put("/BentoComment/bulk/regenerate-reply", { commentIds });
};

// DELETE /BentoComment/bulk/reply
export const bulkDeleteReplies = async (
  commentIds: number[]
): Promise<void> => {
  await api.delete("/BentoComment/bulk/reply", { data: { commentIds } });
};

// PUT /BentoComment/bulk/read
export const bulkMarkAsRead = async (
  commentIds: number[],
  isRead: boolean
): Promise<void> => {
  await api.put("/BentoComment/bulk/read", { commentIds, isRead });
};

// =============================================
// AishaComment - Interaction History
// =============================================

// GET /BentoComment/interactionHistory
export const getInteractionHistory = async (
  params: InteractionHistoryParams
): Promise<PaginatedInteractionHistoryResponse> => {
  const pageNumber = params.PageNumber || 1;
  const pageSize = params.PageSize || 10;

  const response = await api.get<InteractionHistoryItem[]>(
    "/BentoComment/interactionHistory",
    {
      params: {
        CommentedByUserId: params.CommentedByUserId,
        UserPageTokenId: params.UserPageTokenId,
        PageNumber: pageNumber,
        PageSize: pageSize,
      },
    }
  );

  return buildPaginatedResponse(
    response.data,
    response.headers["pagination"],
    pageNumber,
    pageSize
  );
};

// =============================================
// AishaComment - Counts
// =============================================

// GET /BentoComment/count
export const getCommentCounts = async (
  params?: UserCommentOnSocialParams
): Promise<CommentCountResponse> => {
  // Destructuring to remove PageNumber and PageSize, keeping the rest
  const { PageNumber, PageSize, ...apiParams } = params || {};

  const response = await api.get<CommentCountResponse>("/BentoComment/count", {
    params: apiParams,
  });
  return response.data;
};