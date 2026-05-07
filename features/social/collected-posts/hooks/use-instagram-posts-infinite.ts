"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { getInstagramPosts } from "../services/collected-posts.service";
import { PaginationInfo, InstagramPost } from "../types";

interface UseInstagramPostsInfiniteParams {
  userPageTokenId: number;
  enabled?: boolean;
}

export const useInstagramPostsInfinite = ({
  userPageTokenId,
  enabled = true,
}: UseInstagramPostsInfiniteParams) => {
  const pageSize = 10;

  const query = useInfiniteQuery({
    queryKey: ["instagram-posts-infinite", userPageTokenId],
    queryFn: ({ pageParam = 1 }) =>
      getInstagramPosts({
        pageNumber: pageParam,
        pageSize,
        userPageTokenId,
      }),
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    enabled: enabled && !!userPageTokenId,
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // No garbage collection cache
    refetchOnMount: 'always',
  });

  // Flatten all pages into single array
  const allPosts: InstagramPost[] =
    query.data?.pages.flatMap((page) => page.data) ?? [];

  // Get pagination from last page
  const lastPage = query.data?.pages[query.data.pages.length - 1];
  const pagination: PaginationInfo | undefined = lastPage?.pagination;

  return {
    data: allPosts,
    pagination,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
