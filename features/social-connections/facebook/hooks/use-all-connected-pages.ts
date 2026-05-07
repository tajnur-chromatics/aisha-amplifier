"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth/auth-context";
import { getConnectedPages, getUserSocialTokens } from "../services/facebook-pages.service";
import { ConnectedPage } from "../types";

/**
 * Hook to fetch all connected pages from all accounts
 */
export const useAllConnectedPages = () => {
  const { isAuthenticated } = useAuth();

  const query = useQuery({
    queryKey: ["facebook-all-connected-pages"],
    queryFn: async (): Promise<ConnectedPage[]> => {
      const allTokens = await getUserSocialTokens();

      if (!allTokens || allTokens.length === 0) {
        return [];
      }

      // Fetch connected pages for each account in parallel
      const pagesPromises = allTokens.map(async (token) => {
        try {
          return await getConnectedPages(token.userSocialTokenId);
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
