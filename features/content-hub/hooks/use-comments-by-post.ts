"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getComments } from "@/features/engagement-center/services/aisha-comment.service";
import { buildThreadMap, getRootComments } from "@/features/engagement-center/utils/thread-utils";
import { PlatformType } from "../types/content-hub-analytics.types";

interface UseCommentsByPostOptions {
  postId?: string | null;
  mediaId?: string | null;
  platformType: PlatformType;
  enabled?: boolean;
}

export const useCommentsByPost = ({ postId, mediaId, platformType, enabled = true }: UseCommentsByPostOptions) => {
  // Determine which ID to use based on platform
  const isFacebook = platformType === PlatformType.Facebook;
  const identifier = isFacebook ? postId : mediaId;

  const query = useQuery({
    queryKey: ["comments-by-post", postId, mediaId, platformType],
    queryFn: () =>
      getComments({
        PostId: identifier ?? undefined,
        PageSize: 50,
        PageNumber: 1,
      }),
    enabled: enabled && !!identifier,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  const allComments = useMemo(() => query.data?.data || [], [query.data?.data]);
  const comments = useMemo(() => getRootComments(allComments), [allComments]);
  const threadMap = useMemo(() => buildThreadMap(allComments), [allComments]);

  return {
    comments,
    threadMap,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    totalComments: comments.length,
  };
};
