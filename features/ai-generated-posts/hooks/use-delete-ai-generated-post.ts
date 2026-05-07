"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteAiGeneratedPost } from "../services/ai-generated-posts.service";

export const useDeleteAiGeneratedPost = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (aiGeneratedPostId: number) =>
      deleteAiGeneratedPost(aiGeneratedPostId),
    onSuccess: (_, aiGeneratedPostId) => {
      // Invalidate and refetch any queries that contain 'ai-generated-posts' in the key
      queryClient.invalidateQueries({ queryKey: ["ai-generated-posts"] });
      // Remove the specific post from cache
      queryClient.removeQueries({
        queryKey: ["ai-generated-post", aiGeneratedPostId],
      });
      toast.success("Post deleted successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to delete post";
      toast.error(errorMessage);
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