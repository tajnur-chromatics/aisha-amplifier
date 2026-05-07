"use client";

import { useQuery } from "@tanstack/react-query";
import type { PaginationHeader } from "@/features/product-workbench/types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getClips } from "@/services/clip.service";
import type { Clip, ClipFilters } from "@/types/clip";

export const clipKeys = {
  all: ["clips"] as const,
  list: (filters: ClipFilters) => ["clips", "list", filters] as const,
};

export interface UseClipSearchInput {
  search: string;
  moods?: string;
  settings?: string;
  contentRole?: string;
  gender?: string;
  pageNumber: number;
  pageSize?: number;
  enabled?: boolean;
  /** Debounce ms applied only to the `search` input. */
  debounceMs?: number;
}

/**
 * Search clips against GET /api/Clip with debounced search input and
 * page-based pagination. Returns the raw response plus query state.
 */
export function useClipSearch(input: UseClipSearchInput) {
  const debouncedSearch = useDebouncedValue(input.search, input.debounceMs ?? 300);

  const filters: ClipFilters = {
    search: debouncedSearch || undefined,
    moods: input.moods
      ? input.moods
          .split(",")
          .map((m) => m.trim())
          .filter(Boolean)
      : undefined,
    settings: input.settings || undefined,
    contentRole: input.contentRole || undefined,
    gender: input.gender || undefined,
    pageNumber: input.pageNumber,
    pageSize: input.pageSize ?? 24,
  };

  const query = useQuery<{ data: Clip[]; pagination: PaginationHeader }>({
    queryKey: clipKeys.list(filters),
    queryFn: () => getClips(filters),
    enabled: input.enabled !== false,
    // No keepPreviousData: dropping stale page data while next loads makes the
    // skeleton appear immediately on Next/Prev, matching the scroll-to-top.
    staleTime: 30_000,
  });

  return {
    clips: query.data?.data ?? [],
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    debouncedSearch,
  };
}
