import type { CollectedBrandDataPost } from "@/features/social/collected-posts";

export const SCROLL_CONTAINER_SELECTOR = "[data-testid='onboarding-layout'], [data-testid='new-brand-layout']";

export const generatePostId = (post: CollectedBrandDataPost): string => {
  return `${post.platform}-${post.platformId}-${post.postId}`;
};

export const parseMediaUrl = (mediaUrl: string | null | undefined): string | null => {
  if (!mediaUrl) return null;
  try {
    const parsed = JSON.parse(mediaUrl);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].Source) {
      return parsed[0].Source;
    }
  } catch {
    // Not JSON - it's a direct URL
  }
  return mediaUrl;
};
