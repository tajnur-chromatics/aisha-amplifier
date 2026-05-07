"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getAiGeneratedPosts } from "../services/ai-generated-posts.service";
import { AiGeneratedPostsParams, PaginationHeader } from "../types";

export const useAiGeneratedPostsInfinite = (initialParams?: AiGeneratedPostsParams) => {
  const [params, setParams] = useState<AiGeneratedPostsParams | undefined>(initialParams);
  const itemsPerPage = 10;

  // Update params when initialParams changes
  const serializedParams = JSON.stringify(initialParams);
  useEffect(() => {
    setParams(initialParams);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serializedParams]);

  const query = useInfiniteQuery({
    queryKey: ["ai-generated-posts", params, "infinite"],
    queryFn: ({ pageParam = 1 }) =>
      getAiGeneratedPosts(params, {
        currentPage: pageParam,
        itemsPerPage,
      }),
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
  });

  const handleFilterChange = (newParams: AiGeneratedPostsParams) => {
    setParams(newParams);
  };

  // Flatten all pages into single array
  const allPosts = query.data?.pages.flatMap((page) => page.data) ?? [];

  // Get pagination from last page
  const lastPage = query.data?.pages[query.data.pages.length - 1];
  const pagination: PaginationHeader | undefined = lastPage?.pagination;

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
    handleFilterChange,
  };
};
