"use client";
import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/services/api";

export const useUserGeneratedPostInfinite = (
  userId: number,
  platform: string,
  pageSize: number = 10,
  published?: boolean,
  userPageTokenId?: number
) => {
  const query = useInfiniteQuery({
    queryKey: [
      "admin-user-generated-posts-infinite",
      userId,
      platform,
      published,
      userPageTokenId,
    ],
    queryFn: async ({ pageParam = 1 }) => {
      const params: Record<string, string | number | boolean> = {
        UserId: userId,
        Platform: platform,
        PageNumber: pageParam,
        PageSize: pageSize,
      };

      if (published !== undefined) {
        params.Published = published;
      }

      if (userPageTokenId !== undefined) {
        params.UserPageTokenId = userPageTokenId;
      }

      const response = await api.get(`/AdminUser/GetUsersAiGeneratedPosts`, {
        params,
      });

      // Parse pagination from response headers
      const paginationHeader = response.headers["pagination"];
      const pagination = paginationHeader ? JSON.parse(paginationHeader) : null;

      return {
        posts: response.data,
        pagination,
      };
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage.pagination) return undefined;
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    enabled: !!userId,
    staleTime: 0,
  });

  // Flatten all pages into single array
  const allPosts = query.data?.pages.flatMap((page) => page.posts) ?? [];

  // Get pagination from last page
  const lastPage = query.data?.pages[query.data.pages.length - 1];
  const pagination = lastPage?.pagination;

  return {
    posts: allPosts,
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
