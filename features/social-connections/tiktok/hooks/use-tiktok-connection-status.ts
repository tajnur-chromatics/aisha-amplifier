"use client";

import { useQuery } from "@tanstack/react-query";
import { getTikTokConnectionStatus } from "../services/tiktok-auth.service";
import { TikTokConnectionStatus } from "../types";
import { useAuth } from "@/context/auth/auth-context";

/**
 * Hook to fetch TikTok connection status
 */
export const useTikTokConnectionStatus = () => {
  const { isAuthenticated } = useAuth();

  return useQuery<TikTokConnectionStatus, Error>({
    queryKey: ["tiktok-connection-status"],
    queryFn: getTikTokConnectionStatus,
    enabled: isAuthenticated,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};
