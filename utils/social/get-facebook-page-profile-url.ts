/**
 * @deprecated Prefer using API-provided profile pic URLs via getAccountAvatarUrl instead.
 */
export const getFacebookPageProfileUrl = (
  pageId: string,
  size: "small" | "normal" | "large" | "square" | "thumbnail" = "small"
) => `https://graph.facebook.com/${pageId}/picture?type=${size}`;

/**
 * Returns a profile avatar URL for a connected page based on its login method.
 * Prefers API-provided URLs (pageProfilePicUrl, instagramProfilePicUrl),
 * falling back to the Facebook Graph API URL for Facebook/Meta pages.
 */
export const getAccountAvatarUrl = (
  page: {
    pageId?: string;
    pageProfilePicUrl?: string;
    instagramProfilePicUrl?: string;
    loginMethod?: "facebook" | "meta" | "instagram" | "tiktok";
  },
  size: "small" | "normal" | "large" | "square" | "thumbnail" = "small"
): string | undefined => {
  // Prefer API-provided URLs
  if (page.loginMethod === "instagram") return page.instagramProfilePicUrl ?? page.pageProfilePicUrl;
  if (page.pageProfilePicUrl) return page.pageProfilePicUrl;

  // Fallback to Graph API URL for Facebook/Meta pages
  if (!page.pageId) return undefined;
  if (page.pageId.startsWith("ig-direct-")) return undefined;
  return getFacebookPageProfileUrl(page.pageId, size);
};
