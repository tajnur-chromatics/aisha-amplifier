"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteTikTokPost } from "../services/collected-posts.service";

export const useDeleteTikTokPost = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (tikTokPostDataId: number) =>
      deleteTikTokPost(tikTokPostDataId),
    onSuccess: (_, tikTokPostDataId) => {
      queryClient.invalidateQueries({
        queryKey: ["tiktok-posts-infinite"],
        exact: false,
      });

      queryClient.invalidateQueries({
        queryKey: ["tiktok-posts"],
        exact: false,
      });

      queryClient.removeQueries({
        queryKey: ["tiktok-comments", tikTokPostDataId],
      });

      toast.success("TikTok post deleted successfully");
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
};
