import { api } from "@/services/api";

const BASE_URL = "/SocialContentDeletion";

export type SocialPlatform = "Facebook" | "Instagram" | "TikTok";

export interface DeleteResponse {
  success: boolean;
  data: boolean;
  message: string;
  errors: string[];
}

/**
 * Delete a comment from social platform
 * DELETE /SocialContentDeletion/comment/delete/{commentId}
 */
export const deleteCommentOnSocial = async (
  commentId: number
): Promise<DeleteResponse> => {
  const response = await api.delete<DeleteResponse>(
    `${BASE_URL}/comment/delete/${commentId}`
  );
  return response.data;
};

/**
 * Delete a published AI reply on a comment
 * DELETE /SocialContentDeletion/comment/ai-reply-delete/{commentId}
 */
export const deleteCommentReplyOnSocial = async (
  commentId: number
): Promise<DeleteResponse> => {
  const response = await api.delete<DeleteResponse>(
    `${BASE_URL}/comment/ai-reply-delete/${commentId}`
  );
  return response.data;
};

/**
 * Delete a collected post from social platform and database
 * DELETE /SocialContentDeletion/post/collected
 */
export const deleteCollectedPost = async (
  postId: number,
  platform: SocialPlatform
): Promise<DeleteResponse> => {
  const response = await api.delete<DeleteResponse>(
    `${BASE_URL}/post/collected`,
    {
      params: { postId, platform },
    }
  );
  return response.data;
};
