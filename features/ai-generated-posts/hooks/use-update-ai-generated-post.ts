"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateAiGeneratedPost } from "../services/ai-generated-posts.service";
import { UpdateAiGeneratedPostRequest } from "../types";

export const useUpdateAiGeneratedPost = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: UpdateAiGeneratedPostRequest) =>
      updateAiGeneratedPost(request),
    onSuccess: (_, variables) => {
      // Invalidate and refetch any queries that contain 'ai-generated-posts' in the key
      queryClient.invalidateQueries({ queryKey: ["ai-generated-posts"] });
      // Also invalidate the specific post query
      queryClient.invalidateQueries({
        queryKey: ["ai-generated-post", variables.aiGeneratedPostId],
      });
      // Also invalidate scheduling queries (for calendar views)
      queryClient.invalidateQueries({ queryKey: ["scheduling"] });
    },
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update post";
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
