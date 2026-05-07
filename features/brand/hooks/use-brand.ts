"use client";

import { useQuery } from "@tanstack/react-query";
import { getBrandById } from "../services/brand.service";

export const useBrand = (brandId: number | undefined) => {
  const query = useQuery({
    queryKey: ["brand", brandId],
    queryFn: () => getBrandById(brandId!),
    enabled: !!brandId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetched: query.isFetched,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
