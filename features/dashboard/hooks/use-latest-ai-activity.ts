"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { DashboardActivity } from "../types";

export const useLatestAiActivity = () => {
  const query = useQuery<DashboardActivity[]>({
    queryKey: ["latestAiActivity"],
    queryFn: async () => {
      const response = await api.get<DashboardActivity[]>(
        "/Dashboard/latest-ai-activity"
      );
      return response.data;
    },
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
