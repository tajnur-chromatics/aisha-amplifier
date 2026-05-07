"use client";

import { useQuery } from "@tanstack/react-query";

import { getCreditPackages } from "@/features/billing/services/billing-service";
import { CreditPackage } from "@/features/billing/types/credit-package-types";

export const CREDIT_PACKAGES_QUERY_KEY = ["credit-packages"] as const;

export const useCreditPackages = () => {
  return useQuery<CreditPackage[]>({
    queryKey: CREDIT_PACKAGES_QUERY_KEY,
    queryFn: getCreditPackages,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
