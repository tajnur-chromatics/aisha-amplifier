"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth/auth-context";
import { getConnectedPages, getUserSocialTokens } from "../services/facebook-pages.service";
import { type ConnectedPage, mapInstagramDirectToConnectedPage } from "../types";

/**
 * Hook to fetch connected pages from all accounts (Facebook + Instagram Direct).
 * Uses the unified /SocialMedia/GetUserSocialToken endpoint and splits by loginMethod.
 */
export const useConnectedPages = () => {
  const { isAuthenticated } = useAuth();

  return useQuery<ConnectedPage[], Error>({
    queryKey: ["facebook-connected-pages"],
    queryFn: async () => {
      const tokens = await getUserSocialTokens().catch(() => []);

      const fbTokens = tokens.filter((t) => t.loginMethod === "facebook" || t.loginMethod === "meta");
      const igTokens = tokens.filter((t) => t.loginMethod === "instagram");

      // Fetch connected pages for each Facebook account
      const fbPages: ConnectedPage[] = [];
      if (fbTokens.length > 0) {
        const pagesPromises = fbTokens.map(async (token) => {
          try {
            return await getConnectedPages(token.userSocialTokenId);
          } catch {
            return [];
          }
        });
        const allPagesArrays = await Promise.all(pagesPromises);
        fbPages.push(...allPagesArrays.flat());
      }

      // Map Instagram Direct accounts to ConnectedPage shape
      const igPages = igTokens.map((token) =>
        mapInstagramDirectToConnectedPage({ ...token, loginMethod: "instagram" as const }),
      );

      return [...fbPages, ...igPages];
    },
    enabled: isAuthenticated,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};
