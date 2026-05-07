"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { DashboardSummary } from "../types";

export const useDashboardSummary = () => {
  const query = useQuery<DashboardSummary>({
    queryKey: ["dashboardSummary"],
    queryFn: async () => {
      const response = await api.get<DashboardSummary>("/Dashboard/summary");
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
