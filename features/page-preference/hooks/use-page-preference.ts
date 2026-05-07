"use client";

import { useQuery } from "@tanstack/react-query";
import { getPagePreferenceById } from "../services/page-preference.service";

/**
 * Hook to fetch a single page preference by ID
 */
export const usePagePreference = (pagePreferenceId?: number) => {
  return useQuery({
    queryKey: ["page-preference", pagePreferenceId],
    queryFn: () => getPagePreferenceById(pagePreferenceId!),
    enabled: !!pagePreferenceId,
  });
};
