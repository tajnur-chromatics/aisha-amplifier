"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { DashboardActivity } from "../types";

export const useRecentAiActivity = (brandId?: number) => {
  const query = useQuery<DashboardActivity[]>({
    queryKey: ["recentAiActivity", brandId],
    queryFn: async () => {
      const response = await api.get<DashboardActivity[]>("/Dashboard/recent-ai-activity", {
        params: brandId ? { brandId } : undefined,
      });
      return response.data;
    },
    staleTime: 60 * 1000,
  });

  return {
    data: query.data,
    isLoading: query.isPending,
    error: query.error,
    refetch: query.refetch,
  };
};
