"use client";

import { useQuery } from "@tanstack/react-query";
import { getConnectedPages } from "../services/brand.service";

export const useConnectedPages = (brandId: number | undefined) => {
  const query = useQuery({
    queryKey: ["brand", brandId, "connected-pages"],
    queryFn: () => getConnectedPages(brandId!),
    enabled: !!brandId,
    staleTime: 2 * 60 * 1000, // 2 minutes (reduced from 5 to ensure fresher data)
    refetchOnWindowFocus: true, // Refetch when user returns to tab
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
