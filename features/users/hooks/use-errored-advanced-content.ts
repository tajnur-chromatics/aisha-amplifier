"use client";
import { useQuery } from "@tanstack/react-query";
import { getErroredAdvancedContentRequests } from "../services/errored-advanced-content.service";
import {
  ErroredAdvancedContentRequest,
  ErroredAdvancedContentRequestsPagination,
  ErroredAdvancedContentRequestsParams,
} from "../types/errored-advanced-content.types";

export const useErroredAdvancedContentRequests = (params: ErroredAdvancedContentRequestsParams) => {
  const query = useQuery<{
    requests: ErroredAdvancedContentRequest[];
    pagination: ErroredAdvancedContentRequestsPagination | null;
  }>({
    queryKey: ["errored-advanced-content-requests", params],
    queryFn: async () => {
      const response = await getErroredAdvancedContentRequests(params);

      // Extract pagination from headers
      const paginationHeader = response.headers?.pagination;
      let pagination: ErroredAdvancedContentRequestsPagination | null = null;
      if (paginationHeader) {
        try {
          pagination = JSON.parse(paginationHeader);
        } catch {
          console.error("Failed to parse pagination header");
        }
      }

      return {
        requests: response.data,
        pagination,
      };
    },
    staleTime: 0,
  });

  return {
    requests: query.data?.requests,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
