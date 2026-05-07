"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { disconnectTikTokFromAccount } from "../services/tiktok-accounts.service";
import type { DisconnectTikTokRequest } from "../types";

export const useDisconnectTikTokToAccount = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, DisconnectTikTokRequest>({
    mutationFn: disconnectTikTokFromAccount,
    onSuccess: (_data, variables) => {
      toast.success("TikTok account disconnected successfully");

      // Invalidate all connected pages query - despite the "facebook" naming,
      // these query keys contain ALL connected pages across all platforms (TikTok, Instagram, etc.)
      queryClient.invalidateQueries({ queryKey: ["facebook-all-pages"] });
      queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });
      queryClient.invalidateQueries({
        queryKey: ["brand", variables.brandId, "connected-pages"],
      });
      queryClient.invalidateQueries({ queryKey: ["tiktok-connection-status"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to disconnect TikTok account");
    },
  });
};
