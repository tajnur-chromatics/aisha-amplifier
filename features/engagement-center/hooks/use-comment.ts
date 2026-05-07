"use client";

import { useQuery } from "@tanstack/react-query";
import { getCommentById } from "../services/aisha-comment.service";
import { UserCommentOnSocialAPI } from "../types/aisha-comment-types";

export const useComment = (commentId: number | null | undefined) => {
  const query = useQuery<UserCommentOnSocialAPI>({
    queryKey: ["comment", commentId],
    queryFn: () => getCommentById(commentId!),
    enabled: !!commentId && commentId > 0,
  });

  return {
    comment: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
