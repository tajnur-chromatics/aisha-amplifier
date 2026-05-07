"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getConnectionStatus,
  getUserSocialTokens,
} from "../services/facebook-pages.service";
import { ConnectionStatus } from "../types";
import { useAuth } from "@/context/auth/auth-context";

/**
 * Hook to fetch Facebook connection status
 */
export const useConnectionStatus = () => {
  const { isAuthenticated } = useAuth();

  return useQuery<ConnectionStatus | null, Error>({
    queryKey: ["facebook-connection-status"],
    queryFn: async () => {
      // First get connected accounts
      const tokens = await getUserSocialTokens();

      if (!tokens || tokens.length === 0) {
        return null;
      }

      // Get connection status for the first account
      return getConnectionStatus(tokens[0].userSocialTokenId);
    },
    enabled: isAuthenticated,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};
