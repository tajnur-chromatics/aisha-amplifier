"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import {
  FacebookAnalytics,
  FacebookAnalyticsParams,
  FacebookAnalyticsResponse,
  FacebookAnalyticsChartData,
  FacebookAnalyticsChartParams,
  PaginationMetadata,
} from "@/features/content-hub/types/facebook-analytics-types";

// Hook for fetching paginated Facebook Analytics list
export const useFacebookAnalytics = (params?: FacebookAnalyticsParams) => {
  const query = useQuery<FacebookAnalyticsResponse>({
    queryKey: ["facebookAnalytics", params],
    queryFn: async () => {
      const response = await api.get<FacebookAnalytics[]>("/ContentHub/facebookAnalytics", {
        params,
      });

      // Parse pagination from headers
      const paginationHeader = response.headers["pagination"];
      let pagination: PaginationMetadata = {
        currentPage: 1,
        itemsPerPage: 10,
        totalItems: response.data.length,
        totalPages: 1,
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
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  return {
    analytics: query.data?.data || [],
    pagination: query.data?.pagination,
    totalCount: query.data?.pagination?.totalItems || 0,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
};

// Hook for fetching single Facebook Analytics by ID
export const useFacebookAnalyticsById = (id: number) => {
  const query = useQuery<FacebookAnalytics>({
    queryKey: ["facebookAnalytics", id],
    queryFn: async () => {
      const response = await api.get<FacebookAnalytics>(`/ContentHub/facebookAnalytics/${id}`);
      return response.data;
    },
    enabled: id > 0,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  return {
    analytics: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
};

// Hook for fetching Facebook Analytics Chart Data
export const useFacebookAnalyticsChartData = (
  id: number,
  params?: FacebookAnalyticsChartParams
) => {
  const query = useQuery<FacebookAnalyticsChartData[]>({
    queryKey: ["facebookAnalyticsChart", id, params],
    queryFn: async () => {
      const response = await api.get<FacebookAnalyticsChartData[]>(
        `/ContentHub/facebookAnalytics/${id}/chart-data`,
        { params }
      );
      return response.data;
    },
    enabled: id > 0,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  return {
    chartData: query.data || [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
};