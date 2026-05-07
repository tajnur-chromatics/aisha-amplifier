import { useQuery } from "@tanstack/react-query";
import { getPublishedPostLogs } from "../services/published-post-log.service";
import type { GenerationType } from "@/types/published-post-log";

const QUERY_KEY = "publishedPostLogs";

/**
 * Hook to fetch published post logs for a specific generator
 * @param generatorId - The ID of the generator
 * @param generationType - The type of generator ("Image", "Reel", or "Post")
 * @param enabled - Whether the query should be enabled (default: true if generatorId exists)
 */
export const usePublishedPostLogs = (
  generatorId: number | null,
  generationType: GenerationType | null,
  enabled = true
) => {
  return useQuery({
    queryKey: [QUERY_KEY, generatorId, generationType],
    queryFn: () => {
      if (!generatorId || !generationType) {
        throw new Error("Generator ID and type are required");
      }
      return getPublishedPostLogs(generatorId, generationType);
    },
    enabled: enabled && !!generatorId && !!generationType,
    // Don't refetch on window focus for historical data
    refetchOnWindowFocus: false,
    // Cache the data for 5 minutes
    staleTime: 5 * 60 * 1000,
  });
};
