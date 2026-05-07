"use client";

import { useUserCredit } from "./use-user-credit";

export function useOutOfCredits() {
  const { balance, isLoading } = useUserCredit();
  return {
    isOutOfCredits: balance === 0,
    isCreditLoading: isLoading,
  };
}
