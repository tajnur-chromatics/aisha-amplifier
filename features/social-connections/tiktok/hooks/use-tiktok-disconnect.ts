"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { disconnectTikTok } from "../services/tiktok-auth.service";

/**
 * Hook to disconnect TikTok account
 */
export const useTikTokDisconnect = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error>({
    mutationFn: disconnectTikTok,
    onSuccess: () => {
      toast.success("TikTok account disconnected successfully");
      // Invalidate connection status to refresh UI
      queryClient.invalidateQueries({ queryKey: ["tiktok-connection-status"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to disconnect TikTok account");
    },
  });
};
