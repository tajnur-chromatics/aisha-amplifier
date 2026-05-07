"use client";

import { useConnectionStatus } from "@/features/social-connections/facebook/hooks/use-connection-status";
import { ConnectionStatus } from "@/features/social-connections/facebook/types";

interface UseSocialStudioConnectionReturn {
  connectionStatus: ConnectionStatus | null | undefined;
  isLoading: boolean;
  error: Error | null;
  isConnected: boolean;
  platformUserId: string | undefined;
  getFacebookInstagramRoute: () => string;
}

/**
 * Custom hook for Social Studio connection management
 * Determines navigation based on Facebook connection status
 */
export const useSocialStudioConnection = (): UseSocialStudioConnectionReturn => {
  const { data: connectionStatus, isLoading, error } = useConnectionStatus();

  // Determine the correct route based on connection status
  const getFacebookInstagramRoute = (): string => {
    if (connectionStatus?.platformUserId) {
      return "/social-studio/facebook-instagram/onboarding";
    }
    return "/social-studio/facebook-instagram/onboarding";
  };

  return {
    connectionStatus,
    isLoading,
    error,
    isConnected: !!connectionStatus?.platformUserId,
    platformUserId: connectionStatus?.platformUserId,
    getFacebookInstagramRoute,
  };
};
