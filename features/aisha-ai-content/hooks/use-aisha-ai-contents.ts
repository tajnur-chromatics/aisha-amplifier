"use client";

import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { getAishaAIContents } from "../services/aisha-ai-content.service";
import type { PaginationHeader } from "../types";

export const AISHA_AI_CONTENTS_QUERY_KEY = "aisha-ai-contents";

export const useAishaAIContents = (enabled: boolean = true, schedulerStatus?: number) => {
  const [pagination, setPagination] = useState<Partial<PaginationHeader>>({
    currentPage: 1,
    itemsPerPage: 15,
  });

  // Reset to page 1 when re-enabled (without useEffect to avoid render loops)
  const prevEnabled = useRef(enabled);
  if (enabled && !prevEnabled.current) {
    setPagination((prev) => (prev.currentPage === 1 ? prev : { ...prev, currentPage: 1 }));
  }
  prevEnabled.current = enabled;

  const query = useQuery({
    queryKey: [AISHA_AI_CONTENTS_QUERY_KEY, pagination.currentPage, pagination.itemsPerPage, schedulerStatus],
    queryFn: () => getAishaAIContents(pagination, schedulerStatus),
    enabled,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  };

  return {
    data: query.data?.data,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    handlePageChange,
  };
};
