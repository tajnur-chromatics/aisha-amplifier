"use client";

import { useQuery } from "@tanstack/react-query";
import { getOnboardingStatus } from "../services/brand.service";
import { isOnboardingComplete } from "../utils/helpers/brands.helpers";

export const useOnboardingStatus = (brandId: number | undefined) => {
  const query = useQuery({
    queryKey: ["brand", brandId, "onboarding-status"],
    queryFn: () => getOnboardingStatus(brandId!),
    enabled: !!brandId,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data && isOnboardingComplete(data)) {
        return false;
      }
      return 5_000;
    },
    staleTime: 4_000,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
  };
};
