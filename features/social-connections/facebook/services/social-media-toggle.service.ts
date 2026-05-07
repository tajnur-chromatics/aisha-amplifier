import { api } from "@/services/api";

/**
 * Toggle auto-generate post setting for a specific page
 */
export const toggleAutoGeneratePost = async (pageId: string): Promise<void> => {
  const response = await api.put("/SocialMedia/ToggleAutoGeneratePost", {
    pageId: pageId
  });
  return response.data;
};
/**
 * Toggle auto-generate comment setting for a specific page
 */
export const toggleAutoGenerateComment = async (pageId: string): Promise<void> => {
  const response = await api.put("/SocialMedia/ToggleAutoPublishForCommentUserPage", {
    pageId: pageId
  });
  return response.data;
};
/**
 * Toggle connected page status
 */
export const toggleConnectedPage = async (pageId: string): Promise<void> => {
  const response = await api.put("/SocialMedia/ToggleConnectedPage", {
    pageId,
  });
  return response.data;
};

/**
 * Toggle connected social media status (connect/disconnect account)
 */
export const toggleConnectedSocial = async (
  userSocialTokenId: number
): Promise<void> => {
  const response = await api.put(
    `/SocialMedia/ToggleConnectedSocial?userSocialTokenId=${userSocialTokenId}`
  );
  return response.data;
};
