"use client";

import { useQuery } from "@tanstack/react-query";
import { getDataCollectionStatus } from "../services/brand.service";

export const useDataCollectionStatus = (brandId: number | undefined) => {
  const query = useQuery({
    queryKey: ["brand", brandId, "data-collection-status"],
    queryFn: () => getDataCollectionStatus(brandId!),
    enabled: !!brandId,
    staleTime: 30 * 1000, // 30 seconds - shorter stale time for status polling
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
