"use client";

import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";

export function usePlatformAvailability(brandId: number | undefined) {
  const { data: socialTokens, isLoading: isLoadingPages } = useConnectedPages(brandId);
  const { data: tiktokStatus, isLoading: isLoadingTikTok } = useTikTokConnectionStatus();

  const connectedPages = socialTokens?.flatMap((token) => token.connectedPages ?? []) ?? [];

  const hasFacebookPages = connectedPages.some((page) => page.loginMethod?.toLowerCase() === "meta");
  const hasInstagram = connectedPages.some(
    (page) =>
      (page.instagramUserId && page.loginMethod?.toLowerCase() === "meta") ||
      page.loginMethod?.toLowerCase() === "instagram",
  );
  const isTikTokConnected = tiktokStatus?.isConnected ?? false;

  return {
    hasFacebookPages,
    hasInstagram,
    isTikTokConnected,
    isLoading: isLoadingPages || isLoadingTikTok,
    platformAvailable: {
      facebook: hasFacebookPages,
      instagram: hasInstagram,
      tiktok: isTikTokConnected,
    } as Record<string, boolean>,
  };
}
