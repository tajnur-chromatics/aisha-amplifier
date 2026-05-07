"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { toast } from "sonner";
import { invalidateSocialQueries } from "@/features/social-connections/utils/invalidate-social-queries";
import { getInstagramAuthUrl } from "../services/instagram-auth.service";
import { InstagramAuthResponse } from "../types";

interface UseInstagramAuthOptions {
  onAuthSuccess?: () => void;
}

export const useInstagramAuth = (options?: UseInstagramAuthOptions) => {
  const queryClient = useQueryClient();
  const onAuthSuccessRef = useRef(options?.onAuthSuccess);
  onAuthSuccessRef.current = options?.onAuthSuccess;

  const authMutation = useMutation<InstagramAuthResponse, Error>({
    mutationFn: getInstagramAuthUrl,
    onSuccess: (data) => {
      const popup = window.open(data.authUrl, "instagram-auth", "width=600,height=700,scrollbars=yes,resizable=yes");

      if (!popup) {
        toast.error("Please allow popups for Instagram authentication");
        return;
      }

      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          invalidateSocialQueries(queryClient);
        }
      }, 1000);

      const handleMessage = async (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        if (!event.data || typeof event.data.type !== "string") return;

        if (event.data.type === "INSTAGRAM_AUTH_SUCCESS") {
          popup.close();
          toast.success("Instagram connected successfully!");

          invalidateSocialQueries(queryClient);

          onAuthSuccessRef.current?.();
          cleanup();
        } else if (event.data.type === "INSTAGRAM_AUTH_ERROR") {
          popup.close();
          toast.error("Failed to connect Instagram account");
          cleanup();
        }
      };

      window.addEventListener("message", handleMessage);

      const cleanup = () => {
        clearInterval(checkClosed);
        window.removeEventListener("message", handleMessage);
      };

      setTimeout(cleanup, 5 * 60 * 1000);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to initiate Instagram authentication");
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
