"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth/auth-context";
import { getFacebookPages, getUserSocialTokens } from "../services/facebook-pages.service";
import { FacebookPage } from "../types";

export interface FacebookPageWithAccount extends FacebookPage {
  login_method: string;
  userSocialTokenId: number;
  accountName: string;
}

/**
 * Hook to fetch all Facebook pages from all connected accounts
 */
export const useAllFacebookPages = () => {
  const { isAuthenticated } = useAuth();

  const query = useQuery({
    queryKey: ["facebook-all-pages"],
    queryFn: async (): Promise<FacebookPageWithAccount[]> => {
      // First get all connected accounts
      const tokens = await getUserSocialTokens();

      if (!tokens || tokens.length === 0) {
        return [];
      }

      // Fetch pages for each account in parallel
      const pagesPromises = tokens.map(async (token) => {
        try {
          const pages = await getFacebookPages(token.userSocialTokenId);
          return pages.map((page) => ({
            ...page,
            userSocialTokenId: token.userSocialTokenId,
            accountName: token.platformUserName,
          }));
        } catch {
          // If fetching pages for an account fails, return empty array
          return [];
        }
      });

      const allPagesArrays = await Promise.all(pagesPromises);
      return allPagesArrays.flat();
    },
    enabled: isAuthenticated,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
  };
};
