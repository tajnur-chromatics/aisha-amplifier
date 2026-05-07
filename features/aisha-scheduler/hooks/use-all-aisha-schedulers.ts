"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { getAishaSchedulers } from "../services/aisha-scheduler.service";
import type { AishaSchedulerParams } from "../types";

const CALENDAR_PAGE_SIZE = 100;

/**
 * Fetches ALL pages of AishaSchedulers for a date range.
 * Uses useInfiniteQuery with auto-fetch to load every page sequentially,
 * returning a flattened array and a `loadedUpToDate` for progressive skeleton UX.
 *
 * Data is fetched in ascending date order so earlier dates load first.
 */
export const useAllAishaSchedulers = (
  params?: AishaSchedulerParams,
  enabled?: boolean,
) => {
  // Override OrderBy to ascending for progressive loading (earliest dates first)
  const queryParams = useMemo(
    () => (params ? { ...params, OrderBy: "whenToPublish" as const } : undefined),
    [params],
  );

  const query = useInfiniteQuery({
    queryKey: [
      "aisha-schedulers",
      "all-pages",
      queryParams?.BrandId,
      queryParams?.Platform,
      queryParams?.Status,
      queryParams?.ContentType,
      queryParams?.UserPageTokenId,
      queryParams?.FromDate,
      queryParams?.ToDate,
    ],
    queryFn: ({ pageParam = 1 }) =>
      getAishaSchedulers(queryParams, {
        currentPage: pageParam,
        itemsPerPage: CALENDAR_PAGE_SIZE,
      }),
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    enabled: enabled ?? true,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  // Auto-fetch all remaining pages as they become available
  useEffect(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      query.fetchNextPage();
    }
  }, [query.hasNextPage, query.isFetchingNextPage, query.fetchNextPage]);

  // Flatten all pages into a single array
  const allSchedules = useMemo(
    () => query.data?.pages.flatMap((page) => page.data) ?? [],
    [query.data?.pages],
  );

  // Compute loadedUpToDate: the date of the last item fetched so far (ascending order).
  // Cells with date <= loadedUpToDate show real data; cells after show skeletons.
  const loadedUpToDate = useMemo(() => {
    if (allSchedules.length === 0) return null;
    const lastItem = allSchedules[allSchedules.length - 1];
    const date = new Date(lastItem.whenToPublish);
    if (Number.isNaN(date.getTime())) return null;
    // Use start of day so the entire day is considered "loaded"
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  }, [allSchedules]);

  const totalItems =
    query.data?.pages[query.data.pages.length - 1]?.pagination.totalItems;

  const isFullyLoaded =
    !query.isLoading && !query.hasNextPage && !query.isFetchingNextPage;

  return {
    data: allSchedules.length > 0 ? allSchedules : undefined,
    isLoading: query.isLoading,
    isFetchingMore: query.isFetchingNextPage,
    isFullyLoaded,
    loadedUpToDate,
    totalItems,
    refetch: query.refetch,
    error: query.error,
    isError: query.isError,
  };
};
