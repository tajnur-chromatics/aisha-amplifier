"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth/auth-context";
import { getUserSocialTokens } from "../services/facebook-pages.service";
import { UserSocialTokensResponse } from "../types";

/**
 * Hook to fetch all connected Facebook accounts (user social tokens)
 */
export const useUserSocialTokens = () => {
  const { isAuthenticated } = useAuth();

  return useQuery<UserSocialTokensResponse, Error>({
    queryKey: ["facebook-user-social-tokens"],
    queryFn: getUserSocialTokens,
    enabled: isAuthenticated,
    retry: 1,
    refetchOnWindowFocus: true, // Enable refetch on window focus for data freshness
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};
