"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  ContentHubAnalytics,
  ContentHubAnalyticsParams,
  PaginationMetadata,
} from "@/features/content-hub/types/content-hub-analytics.types";
import { api } from "@/services/api";

const DEFAULT_PAGE_SIZE = 12;

export const useContentHubAnalyticsInfinite = (params?: ContentHubAnalyticsParams) => {
  const query = useInfiniteQuery({
    queryKey: [
      "content-hub-analytics",
      params?.BrandId,
      params?.UserPrompt,
      params?.Platforms,
      params?.UserPageTokenIds,
      params?.Sentiments,
      params?.ContentTypes,
      params?.StartDate,
      params?.EndDate,
      params?.TopTenPercentByEngagement,
      params?.AboveAverageReach,
      params?.HighVirality,
      "infinite",
    ],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await api.get<ContentHubAnalytics[]>("/ContentHub/analytics", {
        params: {
          ...params,
          PageNumber: pageParam,
          PageSize: params?.PageSize || DEFAULT_PAGE_SIZE,
        },
        paramsSerializer: {
          indexes: null,
        },
      });

      // Parse pagination from headers
      let pagination: PaginationMetadata = {
        currentPage: pageParam,
        itemsPerPage: params?.PageSize || DEFAULT_PAGE_SIZE,
        totalItems: response.data.length,
        totalPages: 1,
      };

      const paginationHeader = response.headers["pagination"];
      if (paginationHeader) {
        try {
          pagination = JSON.parse(paginationHeader);
        } catch (e) {
          console.error("Failed to parse pagination header:", e);
        }
      }

      return {
        data: response.data,
        pagination,
      };
    },
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    enabled: !!params?.BrandId,
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes - prevent background refetches during pagination
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnMount: false, // Don't refetch on component mount if data exists
  });

  // Flatten all pages into single array - MEMOIZED to prevent new reference on every render
  const allAnalytics = useMemo(() => query.data?.pages.flatMap((page) => page.data) ?? [], [query.data?.pages]);

  // Get pagination from first page (for total count)
  const firstPage = query.data?.pages[0];
  const pagination: PaginationMetadata | undefined = firstPage?.pagination;

  return {
    analytics: allAnalytics,
    pagination,
    totalCount: pagination?.totalItems ?? 0,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
