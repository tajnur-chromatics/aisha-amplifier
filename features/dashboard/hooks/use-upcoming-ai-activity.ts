"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { DashboardActivity } from "../types";

interface UpcomingAiActivityResponse {
  data: DashboardActivity[];
  totalItems: number;
}

export const useUpcomingAiActivity = (brandId?: number) => {
  const query = useQuery<UpcomingAiActivityResponse>({
    queryKey: ["upcomingAiActivity", brandId],
    queryFn: async () => {
      const response = await api.get<DashboardActivity[]>("/Dashboard/upcoming-ai-activity", {
        params: brandId ? { brandId } : undefined,
      });

      const paginationHeader = response.headers["pagination"];
      let totalItems = response.data.length;
      if (paginationHeader) {
        try {
          const parsed = JSON.parse(paginationHeader);
          totalItems = parsed.totalItems ?? totalItems;
        } catch {
          // fallback to array length
        }
      }

      return {
        data: response.data,
        totalItems,
      };
    },
    staleTime: 60 * 1000,
  });

  return {
    data: query.data?.data,
    totalItems: query.data?.totalItems ?? 0,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
