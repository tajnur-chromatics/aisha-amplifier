"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { PendingDecision } from "../types";

interface UsePendingDecisionsOptions {
  enabled?: boolean;
}

export const usePendingDecisions = (brandId?: number, options?: UsePendingDecisionsOptions) => {
  const enabled = options?.enabled ?? true;

  const query = useQuery<PendingDecision[]>({
    queryKey: ["pendingDecisions", brandId],
    queryFn: async () => {
      const response = await api.get<PendingDecision[]>("/Dashboard/pending-decisions", {
        params: brandId ? { brandId } : undefined,
      });
      return response.data;
    },
    enabled,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
