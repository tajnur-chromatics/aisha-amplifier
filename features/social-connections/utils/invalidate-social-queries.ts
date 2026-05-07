import type { QueryClient } from "@tanstack/react-query";

/**
 * Invalidates all social connection query keys across Facebook, Instagram, and TikTok.
 * Call this after any account connect/disconnect/OAuth event to keep UI in sync.
 *
 * For brand-scoped queries (e.g. brand connected-pages), pass brandId.
 */
export const invalidateSocialQueries = (queryClient: QueryClient, brandId?: number) => {
  // Facebook
  queryClient.invalidateQueries({ queryKey: ["facebook-all-pages"] });
  queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });
  queryClient.invalidateQueries({ queryKey: ["facebook-connected-pages"] });
  queryClient.invalidateQueries({ queryKey: ["facebook-connection-status"] });
  queryClient.invalidateQueries({ queryKey: ["facebook-user-social-tokens"] });

  // Instagram
  queryClient.invalidateQueries({ queryKey: ["instagram-all-accounts"] });
  queryClient.invalidateQueries({ queryKey: ["instagram-direct-accounts"] });
  queryClient.invalidateQueries({ queryKey: ["instagram-accounts-by-brand"] });

  // TikTok
  queryClient.invalidateQueries({ queryKey: ["tiktok-connection-status"] });

  // Brand-scoped
  if (brandId !== undefined) {
    queryClient.invalidateQueries({ queryKey: ["brand", brandId, "connected-pages"] });
  }
};
