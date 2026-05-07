"use client";

import { useQuery } from "@tanstack/react-query";
import { getAllBrandsAnalytics } from "@/features/brand-analytics/services/brand-analytics.service";
import type { AnalyticsPeriod } from "@/features/brand-analytics/types/brand-analytics.types";

export const useAllBrandsAnalytics = (period: AnalyticsPeriod, enabled = true) => {
  const query = useQuery({
    queryKey: ["allBrandsAnalytics", period],
    queryFn: () => getAllBrandsAnalytics(period),
    staleTime: 5 * 60 * 1000,
    enabled,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
};
