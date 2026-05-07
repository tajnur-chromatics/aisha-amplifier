"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getFacebookPages,
  getUserSocialTokens,
} from "../services/facebook-pages.service";
import { FacebookPage } from "../types";
import { useAuth } from "@/context/auth/auth-context";

/**
 * FacebookPage with userSocialTokenId included
 */
export type FacebookPageWithToken = FacebookPage & {
  userSocialTokenId: number;
};

/**
 * Hook to fetch Facebook pages from all accounts
 */
export const useFacebookPages = () => {
  const { isAuthenticated } = useAuth();

  return useQuery<FacebookPageWithToken[], Error>({
    queryKey: ["facebook-pages"],
    queryFn: async () => {
      // First get connected accounts
      const tokens = await getUserSocialTokens();

      if (!tokens || tokens.length === 0) {
        return [];
      }

      // Fetch pages for each account in parallel
      const pagesPromises = tokens.map(async (token) => {
        try {
          const pages = await getFacebookPages(token.userSocialTokenId);
          // Augment each page with the userSocialTokenId
          return pages.map((page) => ({
            ...page,
            userSocialTokenId: token.userSocialTokenId,
          }));
        } catch {
          return [];
        }
      });

      const allPagesArrays = await Promise.all(pagesPromises);
      return allPagesArrays.flat();
    },
    enabled: isAuthenticated,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};
