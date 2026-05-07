"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markCommentReviewedCritical } from "../services/user-comments.service";
import { UserCommentOnSocial } from "../types";

interface MarkReviewedParams {
  commentId: number;
  isReviewedCritical: boolean;
}

export const useMarkCommentReviewed = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, isReviewedCritical }: MarkReviewedParams) =>
      markCommentReviewedCritical(commentId, isReviewedCritical),
    onMutate: async ({ commentId, isReviewedCritical }) => {
      // Optimistically update the cache
      await queryClient.cancelQueries({ queryKey: ["user-comments"] });

      // Update all matching queries
      queryClient.setQueriesData<{
        data: UserCommentOnSocial[];
        pagination: unknown;
      }>({ queryKey: ["user-comments"] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((comment) =>
            comment.userCommentOnSocialId === commentId
              ? { ...comment, isReviewedCritical }
              : comment
          ),
        };
      });
    },
    onError: () => {
      // Refetch on error to get the correct state
      queryClient.invalidateQueries({ queryKey: ["user-comments"] });
    },
    onSettled: () => {
      // Refetch to ensure cache is in sync
      queryClient.invalidateQueries({ queryKey: ["user-comments"] });
    },
  });
};
