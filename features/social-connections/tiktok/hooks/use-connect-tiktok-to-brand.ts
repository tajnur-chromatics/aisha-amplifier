"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectTikTokToBrand } from "../services/tiktok-accounts.service";
import type { ConnectTikTokRequest, ConnectTikTokResponse } from "../types";

export const useConnectTikTokToBrand = () => {
  const queryClient = useQueryClient();

  return useMutation<ConnectTikTokResponse, Error, ConnectTikTokRequest>({
    mutationFn: connectTikTokToBrand,
    onSuccess: (data, variables) => {
      toast.success(data.message || "TikTok account connected to brand");

      // Keep the selection step in sync immediately after connection.
      queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });
      queryClient.invalidateQueries({
        queryKey: ["brand", variables.brandId, "connected-pages"],
      });
      queryClient.invalidateQueries({ queryKey: ["automationStatus"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to connect TikTok account");
    },
  });
};
