"use client";

import { useQuery } from "@tanstack/react-query";
import { getAishaSchedulerById } from "../services/aisha-scheduler.service";

export const AISHA_SCHEDULER_QUERY_KEY = "aisha-scheduler";

export function useAishaSchedulerById(id: number | null | undefined) {
  return useQuery({
    queryKey: [AISHA_SCHEDULER_QUERY_KEY, id],
    queryFn: () => getAishaSchedulerById(id!),
    enabled: !!id,
    // NOTE: initialData intentionally NOT used - it blocks refetching after invalidation
    // Parent components should rely on React Query cache instead of passing initialData
    staleTime: 60 * 1000, // 1 minute - reduce excessive refetching while sidebar is open
    gcTime: 5 * 60 * 1000, // 5 minutes garbage collection
    retry: 2,
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
  });
}
