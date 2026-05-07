"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/services/api";
import {
  ContentHubAnalytics,
  ContentHubAnalyticsParams,
  ContentHubAnalyticsResponse,
  ContentHubAnalyticsByIdParams,
  ContentHubAnalyticsHistory,
  ContentHubAnalyticsHistoryParams,
  PaginationMetadata,
  PlatformType,
} from "@/features/content-hub/types/content-hub-analytics.types";

const DEFAULT_PAGINATION: PaginationMetadata = {
  currentPage: 1,
  itemsPerPage: 10,
  totalItems: 0,
  totalPages: 1,
};

const QUERY_CONFIG = {
  staleTime: 30 * 1000,
  gcTime: 5 * 60 * 1000,
} as const;

/**
 * Hook for fetching paginated Content Hub Analytics list
 * Supports filtering by platforms, sentiments, content types, date range, etc.
 */
export const useContentHubAnalytics = (params?: ContentHubAnalyticsParams) => {
  const query = useQuery<ContentHubAnalyticsResponse>({
    queryKey: contentHubAnalyticsKeys.list(params),
    queryFn: async () => {
      const response = await api.get<ContentHubAnalytics[]>(
        "/ContentHub/analytics",
        {
          params, // Don't transform, just pass through
          paramsSerializer: {
            indexes: null, // This serializes as ?Platforms=1&Platforms=2
          },
        }
      );

      // Parse pagination from headers
      const paginationHeader = response.headers["pagination"];
      let pagination: PaginationMetadata = {
        ...DEFAULT_PAGINATION,
        totalItems: response.data.length,
      };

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
    ...QUERY_CONFIG,
  });

  return {
    analytics: query.data?.data ?? [],
    pagination: query.data?.pagination ?? DEFAULT_PAGINATION,
    totalCount: query.data?.pagination?.totalItems ?? 0,
    totalPages: query.data?.pagination?.totalPages ?? 1,
    currentPage: query.data?.pagination?.currentPage ?? 1,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

const MAX_REASONING_RETRIES = 5;
const REASONING_RETRY_INTERVAL = 15000; // 15 seconds

/**
 * Helper to check if any reasoning field is null
 */
const hasNullReasoningFields = (data: ContentHubAnalytics): boolean => {
  const {
    engagementReasoning,
    impressionReasoning,
    performanceReasoning,
    reachReasoning,
  } = data;

  return (
    engagementReasoning === null ||
    impressionReasoning === null ||
    performanceReasoning === null ||
    reachReasoning === null
  );
};

/**
 * Hook for fetching single Content Hub Analytics by ID
 * Requires platform type to differentiate between Facebook and Instagram analytics
 *
 * Includes automatic polling logic: if any reasoning field (engagementReasoning,
 * impressionReasoning, performanceReasoning, reachReasoning) is null,
 * it will poll every 15 seconds up to 5 times until data is ready.
 */
export const useContentHubAnalyticsById = (
  id: number,
  params?: ContentHubAnalyticsByIdParams,
  skip?: boolean
) => {
  const queryClient = useQueryClient();
  const retryCountRef = useRef(0);
  const previousIdRef = useRef(id);
  const [isGeneratingReasoning, setIsGeneratingReasoning] = useState(false);

  // Reset retry state when ID changes (synchronous)
  if (previousIdRef.current !== id) {
    retryCountRef.current = 0;
    previousIdRef.current = id;
  }

  const query = useQuery<ContentHubAnalytics>({
    queryKey: contentHubAnalyticsKeys.detail(id, params),
    queryFn: async () => {
      const response = await api.get<ContentHubAnalytics>(
        `/ContentHub/analytics/${id}`,
        { params }
      );
      return response.data;
    },
    enabled: !skip && id > 0, // Only run if not skipped and id is valid
    ...QUERY_CONFIG,
  });

  // Poll if reasoning fields are null (max 5 attempts, 10s interval)
  useEffect(() => {
    if (!query.data || query.isFetching) {
      return;
    }

    const needsRetry =
      hasNullReasoningFields(query.data) &&
      retryCountRef.current < MAX_REASONING_RETRIES;

    if (needsRetry) {
      setIsGeneratingReasoning(true);
      retryCountRef.current += 1;

      const timeoutId = setTimeout(() => {
        queryClient.invalidateQueries({
          queryKey: contentHubAnalyticsKeys.detail(id, params),
        });
      }, REASONING_RETRY_INTERVAL);

      return () => clearTimeout(timeoutId);
    } else {
      setIsGeneratingReasoning(false);
    }
  }, [query.data, query.isFetching, id, params, queryClient]);

  // Reset isGeneratingReasoning when ID changes
  useEffect(() => {
    setIsGeneratingReasoning(false);
  }, [id]);

  return {
    analytics: query.data ?? null,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    /** True while polling for AI-generated reasoning fields */
    isGeneratingReasoning,
  };
};

/**
 * Hook for fetching Content Hub Analytics History data
 * Returns historical metrics for charting/trending purposes
 */
export const useContentHubAnalyticsHistory = (
  id: number,
  params?: ContentHubAnalyticsHistoryParams
) => {
  const query = useQuery<ContentHubAnalyticsHistory[]>({
    queryKey: contentHubAnalyticsKeys.history(id, params),
    queryFn: async () => {
      const response = await api.get<ContentHubAnalyticsHistory[]>(
        `/ContentHub/analytics/${id}/history`,
        { params }
      );
      return response.data;
    },
    enabled: id > 0,
    ...QUERY_CONFIG,
  });

  return {
    history: query.data ?? [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Combined hook for fetching analytics detail with its history
 * Useful when you need both on a detail page
 */
export const useContentHubAnalyticsWithHistory = (
  id: number,
  platformType?: PlatformType,
  historyType?: number
) => {
  const analyticsQuery = useContentHubAnalyticsById(id, { platformType });
  const historyQuery = useContentHubAnalyticsHistory(id, {
    platformType,
    historyType,
  });

  return {
    analytics: analyticsQuery.analytics,
    history: historyQuery.history,
    isLoading: analyticsQuery.isLoading || historyQuery.isLoading,
    isFetching: analyticsQuery.isFetching || historyQuery.isFetching,
    isError: analyticsQuery.isError || historyQuery.isError,
    error: analyticsQuery.error || historyQuery.error,
    refetch: async () => {
      await Promise.all([analyticsQuery.refetch(), historyQuery.refetch()]);
    },
  };
};

// Query key factory for external cache invalidation
export const contentHubAnalyticsKeys = {
  all: ["contentHubAnalytics"] as const,
  lists: () => [...contentHubAnalyticsKeys.all, "list"] as const,
  list: (params?: ContentHubAnalyticsParams) =>
    [...contentHubAnalyticsKeys.lists(), params] as const,
  details: () => [...contentHubAnalyticsKeys.all, "detail"] as const,
  detail: (id: number, params?: ContentHubAnalyticsByIdParams) =>
    [...contentHubAnalyticsKeys.details(), id, params] as const,
  histories: () => [...contentHubAnalyticsKeys.all, "history"] as const,
  history: (id: number, params?: ContentHubAnalyticsHistoryParams) =>
    [...contentHubAnalyticsKeys.histories(), id, params] as const,
};
