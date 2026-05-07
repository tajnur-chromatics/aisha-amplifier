"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { completeTikTokAuth } from "../services/tiktok-auth.service";
import { TikTokCallbackRequest, TikTokCallbackResponse } from "../types";

/**
 * Hook to handle TikTok OAuth callback
 * Calls API with code and state from URL parameters
 */
export const useTikTokCallback = () => {
  const queryClient = useQueryClient();

  return useMutation<TikTokCallbackResponse, Error, TikTokCallbackRequest>({
    mutationFn: completeTikTokAuth,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tiktok-connection-status"] });
      queryClient.invalidateQueries({ queryKey: ["facebook-all-pages"] });
      queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });

      // Send success message to parent window if in popup
      if (window.opener) {
        window.opener.postMessage({ type: "TIKTOK_AUTH_SUCCESS", data }, window.location.origin);
      }
    },
    onError: (error) => {
      const errorMessage = error.message || "Failed to complete TikTok authentication";
      toast.error(errorMessage);

      // Send error message to parent window if in popup
      if (window.opener) {
        window.opener.postMessage({ type: "TIKTOK_AUTH_ERROR", error: errorMessage }, window.location.origin);
      }
    },
  });
};
