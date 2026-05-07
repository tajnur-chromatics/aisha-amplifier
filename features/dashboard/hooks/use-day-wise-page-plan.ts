"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { PostPlanningItem } from "../types";

interface DayWisePagePlanParams {
  UserPageTokenId: number;
  Platform: string;
  TargetDate: string; // $date-time format, e.g., "2026-03-14"
}

interface UseDayWisePagePlanOptions {
  enabled?: boolean;
}

export const useDayWisePagePlan = (params: DayWisePagePlanParams, options?: UseDayWisePagePlanOptions) => {
  const query = useQuery<PostPlanningItem>({
    queryKey: ["dayWisePagePlan", params],
    queryFn: async () => {
      const response = await api.get<PostPlanningItem>("/PostPlanning/day-wise-page-plan", {
        params: {
          UserPageTokenId: params.UserPageTokenId,
          Platform: params.Platform,
          TargetDate: params.TargetDate,
        },
      });
      return response.data;
    },
    // Plan goal must always reflect the latest AI-generated recommendation for the selected page/date.
    // Disabling cache ensures users see fresh data when switching selections or reopening the dialog.
    staleTime: 0,
    gcTime: 5 * 60 * 1000, // Keep cache for 5min to avoid refetching during brief unmounts
    refetchOnMount: "always",
    enabled: options?.enabled ?? (!!params.UserPageTokenId && !!params.Platform && !!params.TargetDate),
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
