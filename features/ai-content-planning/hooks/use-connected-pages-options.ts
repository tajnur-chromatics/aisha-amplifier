"use client";

import { useMemo } from "react";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import { usePagePreferences } from "@/features/page-preference/hooks/use-page-preferences";
import type { PagePreference } from "@/features/page-preference/types";
import { getAccountAvatarUrl } from "@/utils/social";

export interface ConnectedPageOption {
  userPageTokenId: number;
  pageName: string;
  platform: string;
  avatarUrl?: string;
}

interface UseConnectedPagesOptionsReturn {
  connectedPages: ConnectedPageOption[];
  getSelectedPage: (userPageTokenId: number, platform: string) => ConnectedPageOption | null;
  getSelectedPagePref: (userPageTokenId: number) => PagePreference | null;
}

export function useConnectedPagesOptions(brandId: number): UseConnectedPagesOptionsReturn {
  const { data: socialTokens } = useConnectedPages(brandId);
  const { data: pagePreferences } = usePagePreferences(brandId);

  const connectedPages = useMemo<ConnectedPageOption[]>(() => {
    if (!socialTokens) return [];

    const pages: ConnectedPageOption[] = [];

    for (const token of socialTokens) {
      for (const page of token.connectedPages) {
        if (!page.isConnected) continue;

        if (page.loginMethod !== "instagram" && page.loginMethod !== "tiktok") {
          pages.push({
            userPageTokenId: page.userPageTokenId,
            pageName: page.pageName,
            platform: "facebook",
            avatarUrl: getAccountAvatarUrl(page) || token.platformProfilePicUrl,
          });
        }

        if (page.instagramUserId) {
          pages.push({
            userPageTokenId: page.userPageTokenId,
            pageName: page.instagramUsername || page.pageName,
            platform: "instagram",
            avatarUrl: getAccountAvatarUrl({ ...page, loginMethod: "instagram" }) || token.platformProfilePicUrl,
          });
        }

        if (page.loginMethod === "tiktok") {
          pages.push({
            userPageTokenId: page.userPageTokenId,
            pageName: page.pageName,
            platform: "tiktok",
            avatarUrl: page.pageProfilePicUrl || token.platformProfilePicUrl,
          });
        }
      }
    }

    return pages;
  }, [socialTokens]);

  const getSelectedPage = useMemo(() => {
    return (userPageTokenId: number, platform: string) => {
      return (
        connectedPages.find((page) => page.userPageTokenId === userPageTokenId && page.platform === platform) ?? null
      );
    };
  }, [connectedPages]);

  const getSelectedPagePref = useMemo(() => {
    return (userPageTokenId: number) => {
      if (!pagePreferences || userPageTokenId == null) return null;

      return pagePreferences.find((pref) => pref.userPageTokenId === userPageTokenId) ?? null;
    };
  }, [pagePreferences]);

  return {
    connectedPages,
    getSelectedPage,
    getSelectedPagePref,
  };
}
