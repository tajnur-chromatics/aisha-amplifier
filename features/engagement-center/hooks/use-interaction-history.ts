"use client";

import { useQuery } from "@tanstack/react-query";
import { getInteractionHistory } from "../services/aisha-comment.service";

interface UseInteractionHistoryOptions {
  commentedByUserId: string | null;
  userPageTokenId: number | null;
  pageNumber?: number;
  pageSize?: number;
  enabled?: boolean;
}

export const useInteractionHistory = ({
  commentedByUserId,
  userPageTokenId,
  pageNumber = 1,
  pageSize = 10,
  enabled = true,
}: UseInteractionHistoryOptions) => {
  const query = useQuery({
    queryKey: [
      "interaction-history",
      commentedByUserId,
      userPageTokenId,
      pageNumber,
      pageSize,
    ],
    queryFn: () =>
      getInteractionHistory({
        CommentedByUserId: commentedByUserId!,
        UserPageTokenId: userPageTokenId!,
        PageNumber: pageNumber,
        PageSize: pageSize,
      }),
    enabled:
      enabled && commentedByUserId !== null && userPageTokenId !== null,
    staleTime: 30000, // 30 seconds
  });

  return {
    interactions: query.data?.data ?? [],
    pagination: query.data?.pagination ?? null,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
