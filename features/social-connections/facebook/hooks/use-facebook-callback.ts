"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { completeFacebookAuth } from "../services/facebook-auth.service";
import { FacebookCallbackRequest, FacebookCallbackResponse } from "../types";

/**
 * Hook to handle Facebook OAuth callback
 * Calls API with code and state from URL parameters
 */
export const useFacebookCallback = () => {
  const queryClient = useQueryClient();

  return useMutation<FacebookCallbackResponse, Error, FacebookCallbackRequest>({
    mutationFn: completeFacebookAuth,
    onSuccess: (data) => {
      if (data.isSuccess) {
        // Invalidate queries to refresh social tokens and pages data
        queryClient.invalidateQueries({ queryKey: ["facebook-user-social-tokens"] });
        queryClient.invalidateQueries({ queryKey: ["facebook-all-pages"] });
        queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });

        // Send success message to parent window if in popup
        if (window.opener) {
          window.opener.postMessage({ type: "FACEBOOK_AUTH_SUCCESS" }, window.location.origin);
        }
      } else {
        // Handle API success response but with isSuccess: false
        toast.error(data.message || "Failed to connect Facebook account");

        // Send error message to parent window if in popup
        if (window.opener) {
          window.opener.postMessage({ type: "FACEBOOK_AUTH_ERROR", error: data.message }, window.location.origin);
        }
      }
    },
    onError: (error) => {
      const errorMessage = error.message || "Failed to complete Facebook authentication";
      toast.error(errorMessage);

      // Send error message to parent window if in popup
      if (window.opener) {
        window.opener.postMessage({ type: "FACEBOOK_AUTH_ERROR", error: errorMessage }, window.location.origin);
      }
    },
  });
};
