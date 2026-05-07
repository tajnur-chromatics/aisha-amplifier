"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { getTikTokPosts } from "../services/collected-posts.service";
import { PaginationInfo, TikTokPost } from "../types";

interface UseTikTokPostsInfiniteParams {
  userTikTokTokenId: number;
  enabled?: boolean;
}

export const useTikTokPostsInfinite = ({
  userTikTokTokenId,
  enabled = true,
}: UseTikTokPostsInfiniteParams) => {
  const pageSize = 10;

  const query = useInfiniteQuery({
    queryKey: ["tiktok-posts-infinite", userTikTokTokenId],
    queryFn: ({ pageParam = 1 }) =>
      getTikTokPosts({
        pageNumber: pageParam,
        pageSize,
        userPageTokenId: userTikTokTokenId,
      }),
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    enabled: enabled && !!userTikTokTokenId,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
  });

  // Flatten all pages into single array
  const allPosts: TikTokPost[] =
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
