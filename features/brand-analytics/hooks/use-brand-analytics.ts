"use client";

import { useQuery } from "@tanstack/react-query";
import { getBrandAnalytics } from "@/features/brand-analytics/services/brand-analytics.service";
import type { AnalyticsPeriod } from "@/features/brand-analytics/types/brand-analytics.types";

export const useBrandAnalytics = (brandId: number | null, period: AnalyticsPeriod) => {
  const query = useQuery({
    queryKey: ["brandAnalytics", brandId, period],
    queryFn: () => getBrandAnalytics(brandId!, period),
    enabled: !!brandId,
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
};
