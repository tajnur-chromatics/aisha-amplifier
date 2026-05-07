"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { toast } from "sonner";
import { invalidateSocialQueries } from "@/features/social-connections/utils/invalidate-social-queries";
import { getFacebookAuthUrl } from "../services/facebook-auth.service";
import { FacebookAuthResponse } from "../types";

interface UseFacebookAuthOptions {
  onAuthSuccess?: () => void;
}

export const useFacebookAuth = (options?: UseFacebookAuthOptions) => {
  const queryClient = useQueryClient();
  const onAuthSuccessRef = useRef(options?.onAuthSuccess);
  onAuthSuccessRef.current = options?.onAuthSuccess;

  // Main auth mutation
  const authMutation = useMutation<FacebookAuthResponse, Error>({
    mutationFn: getFacebookAuthUrl,
    onSuccess: (data) => {
      // Open popup window with the Facebook auth URL
      const popup = window.open(data.authUrl, "facebook-auth", "width=600,height=700,scrollbars=yes,resizable=yes");

      if (!popup) {
        toast.error("Please allow popups for Facebook authentication");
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
      const handleMessage = async (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;

        if (event.data.type === "FACEBOOK_AUTH_SUCCESS") {
          clearInterval(checkClosed);
          popup.close();
          toast.success("Facebook connected successfully!");

          invalidateSocialQueries(queryClient);

          // Call the onAuthSuccess callback if provided
          onAuthSuccessRef.current?.();
        } else if (event.data.type === "FACEBOOK_AUTH_ERROR") {
          clearInterval(checkClosed);
          popup.close();
          toast.error("Failed to connect Facebook account");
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
      toast.error(error.message || "Failed to initiate Facebook authentication");
    },
  });

  // Function to initiate auth after prerequisites are confirmed
  const proceedWithAuth = () => {
    authMutation.mutate();
  };

  return {
    ...authMutation,
    proceedWithAuth,
  };
};
