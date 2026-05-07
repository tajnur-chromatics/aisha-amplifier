"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { completeInstagramAuth } from "../services/instagram-auth.service";
import { InstagramCallbackRequest, InstagramCallbackResponse } from "../types";

export const useInstagramCallback = () => {
  return useMutation<
    InstagramCallbackResponse,
    Error,
    InstagramCallbackRequest
  >({
    mutationFn: completeInstagramAuth,
    onSuccess: (data) => {
      if (data.isSuccess) {
        if (window.opener) {
          window.opener.postMessage(
            { type: "INSTAGRAM_AUTH_SUCCESS" },
            window.location.origin
          );
        } else {
          toast.success(
            data.message || "Instagram account connected successfully"
          );
        }
      } else {
        toast.error(data.message || "Failed to connect Instagram account");

        if (window.opener) {
          window.opener.postMessage(
            { type: "INSTAGRAM_AUTH_ERROR", error: data.message },
            window.location.origin
          );
        }
      }
    },
    onError: (error) => {
      const errorMessage =
        error.message || "Failed to complete Instagram authentication";
      toast.error(errorMessage);

      if (window.opener) {
        window.opener.postMessage(
          { type: "INSTAGRAM_AUTH_ERROR", error: errorMessage },
          window.location.origin
        );
      }
    },
  });
};
