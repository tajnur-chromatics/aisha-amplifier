"use client";

import { useQuery } from "@tanstack/react-query";
import { getAiGeneratedPostById } from "../services/ai-generated-posts.service";

export const useAiGeneratedPost = (aiGeneratedPostId: number | undefined, enabled = true) => {
  const query = useQuery({
    queryKey: ["ai-generated-post", aiGeneratedPostId],
    queryFn: () => {
      if (!aiGeneratedPostId) {
        throw new Error("AI Generated Post ID is required");
      }
      return getAiGeneratedPostById(aiGeneratedPostId);
    },
    enabled: enabled && !!aiGeneratedPostId,
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
