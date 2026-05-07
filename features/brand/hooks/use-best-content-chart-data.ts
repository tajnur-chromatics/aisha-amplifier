"use client";

import { useQuery } from "@tanstack/react-query";
import { getBestContentChartData } from "../services/brand.service";

export const useBestContentChartData = (brandId: number | undefined) => {
  const query = useQuery({
    queryKey: ["bestContentChartData", brandId],
    queryFn: () => getBestContentChartData(brandId!),
    enabled: !!brandId,
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
  };
};
