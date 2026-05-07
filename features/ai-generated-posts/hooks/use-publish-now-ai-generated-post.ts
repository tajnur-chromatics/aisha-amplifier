"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { publishNowAiGeneratedPost } from "../services/ai-generated-posts.service";

export const usePublishNowAiGeneratedPost = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (aiGeneratedPostId: number) =>
      publishNowAiGeneratedPost(aiGeneratedPostId),
    onSuccess: () => {
      // Invalidate and refetch any queries that contain 'ai-generated-posts' in the key
      queryClient.invalidateQueries({ queryKey: ["ai-generated-posts"] });
      toast.success("Post published successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to publish post";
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
