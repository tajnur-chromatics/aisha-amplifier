"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { DashboardBrandsResponse } from "../types";

interface UseDashboardBrandsOptions {
  brandId?: number;
  fromDate?: string;
  toDate?: string;
  enabled?: boolean;
}

export const useDashboardBrands = (brandIdOrOptions?: number | UseDashboardBrandsOptions) => {
  const options: UseDashboardBrandsOptions =
    typeof brandIdOrOptions === "number" ? { brandId: brandIdOrOptions } : (brandIdOrOptions ?? {});

  const { brandId, fromDate, toDate, enabled = true } = options;

  const query = useQuery<DashboardBrandsResponse>({
    queryKey: ["dashboardBrands", brandId, fromDate, toDate],
    queryFn: async () => {
      const params: Record<string, string | number> = {};
      if (brandId) params.brandId = brandId;
      if (fromDate) params.FromDate = fromDate;
      if (toDate) params.ToDate = toDate;

      const response = await api.get<DashboardBrandsResponse>("/Dashboard/brands", {
        params: Object.keys(params).length > 0 ? params : undefined,
      });
      return response.data;
    },
    enabled,
    staleTime: 60 * 1000,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
