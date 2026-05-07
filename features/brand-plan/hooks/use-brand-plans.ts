"use client";

import { useQuery } from "@tanstack/react-query";
import { getBrandPlans } from "../services/brand-plan.service";

export const useBrandPlans = (brandId: number | undefined) => {
  const query = useQuery({
    queryKey: ["brand-plans", brandId],
    queryFn: () => getBrandPlans({ BrandId: brandId! }),
    enabled: !!brandId,
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data?.data,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
