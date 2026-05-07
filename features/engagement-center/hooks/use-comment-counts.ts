"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCommentCounts } from "../services/aisha-comment.service";
import type { StatusFilter, UserCommentOnSocialParams } from "../types/aisha-comment-types";

export type TabCountMap = Record<StatusFilter | "All", number>;

export function useCommentCounts(params?: UserCommentOnSocialParams) {
  const { data, isLoading } = useQuery({
    queryKey: ["comment-counts", params],
    queryFn: () => getCommentCounts(params),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

  const tabCounts = useMemo((): TabCountMap | null => {
    if (!data) return null;

    return {
      Unread: data.unreadCount,
      Awaiting: data.criticalCount,
      "AI replied": data.replyPublishedCount,
      Escalated: data?.escalatedCount ?? 0,
      Done: data.readCount,
      All: data.allCount,
    };
  }, [data]);

  return { tabCounts, isCountsLoading: isLoading };
}
