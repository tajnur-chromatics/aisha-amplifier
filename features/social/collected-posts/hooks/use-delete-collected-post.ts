"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  deleteCollectedPost,
  SocialPlatform,
} from "@/services/social-content-deletion.service";

interface DeleteCollectedPostParams {
  postId: number;
  platform: SocialPlatform;
}

export const useDeleteCollectedPost = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ postId, platform }: DeleteCollectedPostParams) =>
      deleteCollectedPost(postId, platform),
    onSuccess: (response, { postId, platform }) => {
      if (platform === "Facebook") {
        queryClient.invalidateQueries({
          queryKey: ["facebook-posts-infinite"],
          exact: false,
        });
        queryClient.invalidateQueries({
          queryKey: ["facebook-posts"],
          exact: false,
        });
        queryClient.removeQueries({
          queryKey: ["facebook-comments", postId],
        });
      } else if (platform === "Instagram") {
        queryClient.invalidateQueries({
          queryKey: ["instagram-posts-infinite"],
          exact: false,
        });
        queryClient.invalidateQueries({
          queryKey: ["instagram-posts"],
          exact: false,
        });
        queryClient.removeQueries({
          queryKey: ["instagram-comments", postId],
        });
      } else if (platform === "TikTok") {
        queryClient.invalidateQueries({
          queryKey: ["tiktok-posts-infinite"],
          exact: false,
        });
        queryClient.invalidateQueries({
          queryKey: ["tiktok-posts"],
          exact: false,
        });
        queryClient.removeQueries({
          queryKey: ["tiktok-comments", postId],
        });
      }

      toast.success(response.message);
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete post";
      toast.error(errorMessage);
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
};
