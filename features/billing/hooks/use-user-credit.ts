"use client";

import { useQuery } from "@tanstack/react-query";
import { getAdminUserCredit, getUserCredit } from "@/features/billing/services/billing-service";
import { UserCreditResponse } from "@/features/billing/types/user-credit-types";

export const USER_CREDIT_QUERY_KEY = ["user-credit"] as const;

export const useUserCredit = (userId?: number) => {
  const query = useQuery<UserCreditResponse>({
    queryKey: [...USER_CREDIT_QUERY_KEY, ...(userId !== undefined ? ["admin", userId] : [])],
    queryFn: () => (userId !== undefined ? getAdminUserCredit(userId) : getUserCredit()),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  // Clamp negative balances to 0 for display. Backend may return negative
  // values (e.g. over-usage), but UX spec is to surface 0 instead.
  const rawBalance = query.data?.balance ?? 0;
  const displayBalance = Math.max(0, rawBalance);

  return {
    balance: displayBalance,
    rawBalance,
    totalPurchased: query.data?.totalPurchased ?? 0,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
