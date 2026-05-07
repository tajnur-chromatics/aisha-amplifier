"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getComments } from "../services/aisha-comment.service";
import { PaginationInfo, UserCommentOnSocialAPI, UserCommentOnSocialParams } from "../types/aisha-comment-types";
import { buildThreadMap, getRootComments, type ThreadMap } from "../utils/thread-utils";

interface UseCommentsOptions {
  initialParams?: UserCommentOnSocialParams;
  enabled?: boolean;
  pageSize?: number;
}

export const useComments = ({ initialParams, enabled = true, pageSize = 10 }: UseCommentsOptions = {}) => {
  const query = useInfiniteQuery({
    queryKey: ["comments-infinite", initialParams, pageSize],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await getComments({
        ...initialParams,
        PageNumber: pageParam,
        PageSize: pageSize,
      });
      return response;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      // Check if there are more pages
      if (lastPage.pagination.currentPage < lastPage.pagination.totalPages) {
        return lastPage.pagination.currentPage + 1;
      }
      return undefined; // No more pages
    },
    enabled,
    staleTime: 30 * 1000, // 30s — show cached data instantly, refetch in background
    gcTime: 5 * 60 * 1000, // 5min — keep inactive tab data in cache
  });

  // Flatten all pages into single array of comments
  const allComments = useMemo((): UserCommentOnSocialAPI[] => {
    if (!query.data?.pages) return [];
    return query.data.pages.flatMap((page) => page.data);
  }, [query.data?.pages]);

  // Thread reconstruction: group replies by parent and filter to root comments only
  const threadMap = useMemo((): ThreadMap => buildThreadMap(allComments), [allComments]);
  const rootComments = useMemo(() => getRootComments(allComments), [allComments]);

  // Get pagination info from the last page
  const pagination = useMemo((): PaginationInfo | undefined => {
    if (!query.data?.pages || query.data.pages.length === 0) return undefined;
    const lastPage = query.data.pages[query.data.pages.length - 1];
    return lastPage.pagination;
  }, [query.data?.pages]);

  // Calculate total loaded and total available
  const totalLoaded = rootComments.length;
  const totalAvailable = query.data?.pages?.[0]?.pagination.totalItems ?? 0;

  // Load more function
  const loadMore = () => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      query.fetchNextPage();
    }
  };

  // Check if has more pages
  const hasMore = query.hasNextPage ?? false;

  return {
    // Data
    comments: rootComments,
    allComments,
    rootComments,
    threadMap,
    pagination,
    totalLoaded,
    totalAvailable,

    // Loading states
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    isError: query.isError,
    error: query.error,

    // Actions
    refetch: query.refetch,
    loadMore,
    hasMore,
  };
};
