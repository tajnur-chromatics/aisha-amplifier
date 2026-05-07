"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { disconnectTikTokFromBrand } from "../services/tiktok-accounts.service";
import type { DisconnectTikTokRequest } from "../types";

export const useDisconnectTikTokToBrand = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, DisconnectTikTokRequest>({
    mutationFn: disconnectTikTokFromBrand,
    onSuccess: (_data, variables) => {
      toast.success("TikTok account disconnected successfully from brand");

      queryClient.invalidateQueries({ queryKey: ["facebook-all-pages"] });
      queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });
      queryClient.invalidateQueries({
        queryKey: ["brand", variables.brandId, "connected-pages"],
      });
      queryClient.invalidateQueries({ queryKey: ["tiktok-connection-status"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to disconnect TikTok account from brand");
    },
  });
};
