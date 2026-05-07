"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { toast } from "sonner";
import { invalidateSocialQueries } from "@/features/social-connections/utils/invalidate-social-queries";
import { getTikTokAuthUrl } from "../services/tiktok-auth.service";
import { TikTokAuthResponse } from "../types";

interface UseTikTokAuthOptions {
  onAuthSuccess?: () => void;
}

export const useTikTokAuth = (options?: UseTikTokAuthOptions) => {
  const queryClient = useQueryClient();
  const onAuthSuccessRef = useRef(options?.onAuthSuccess);
  onAuthSuccessRef.current = options?.onAuthSuccess;

  const authMutation = useMutation<TikTokAuthResponse, Error>({
    mutationFn: getTikTokAuthUrl,
    onSuccess: (data) => {
      // Open popup window with the TikTok auth URL
      const popup = window.open(data.authUrl, "tiktok-auth", "width=600,height=700,scrollbars=yes,resizable=yes");

      if (!popup) {
        toast.error("Please allow popups for TikTok authentication");
        return;
      }

      // Listen for popup closure or successful authentication
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          invalidateSocialQueries(queryClient);
        }
      }, 1000);

      // Listen for messages from the popup
      const handleMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        if (!event.data || typeof event.data.type !== "string") return;

        if (event.data.type === "TIKTOK_AUTH_SUCCESS") {
          popup.close();
          toast.success("TikTok connected successfully!");

          invalidateSocialQueries(queryClient);
          // Call the onAuthSuccess callback if provided
          onAuthSuccessRef.current?.();
          cleanup();
        } else if (event.data.type === "TIKTOK_AUTH_ERROR") {
          popup.close();
          toast.error(event.data.error || "Failed to connect TikTok account");
          cleanup();
        }
      };

      window.addEventListener("message", handleMessage);

      // Cleanup
      const cleanup = () => {
        clearInterval(checkClosed);
        window.removeEventListener("message", handleMessage);
      };

      // Cleanup after 5 minutes (timeout)
      setTimeout(cleanup, 5 * 60 * 1000);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to initiate TikTok authentication");
    },
  });

  const proceedWithAuth = () => {
    authMutation.mutate();
  };

  return {
    ...authMutation,
    proceedWithAuth,
  };
};
