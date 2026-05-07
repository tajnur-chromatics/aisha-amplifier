"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { getAishaLedger, getAishaLedgerSummary } from "@/features/aisha-ledger/services/aisha-ledger.service";
import { AishaLedgerParams, PaginationMetadata } from "@/features/aisha-ledger/types";

export const AISHA_LEDGER_QUERY_KEY = ["aisha-ledger"] as const;

export interface AishaLedgerFilters {
  userId?: number;
  userName?: string;
  userEmail?: string;
  startDate?: string;
  endDate?: string;
}

/**
 * Hook for paginated AishaLedger entries with filtering support.
 */
export const useAishaLedger = (initialPageSize = 10) => {
  const [pagination, setPagination] = useState<Pick<PaginationMetadata, "currentPage" | "itemsPerPage">>({
    currentPage: 1,
    itemsPerPage: initialPageSize,
  });

  const [filters, setFilters] = useState<AishaLedgerFilters>({});

  const params = useMemo<AishaLedgerParams>(
    () => ({
      PageNumber: pagination.currentPage,
      PageSize: pagination.itemsPerPage,
      ...(filters.userId !== undefined && { UserId: filters.userId }),
      ...(filters.userName && { UserName: filters.userName }),
      ...(filters.userEmail && { UserEmail: filters.userEmail }),
      ...(filters.startDate && { StartDate: filters.startDate }),
      ...(filters.endDate && { EndDate: filters.endDate }),
    }),
    [pagination.currentPage, pagination.itemsPerPage, filters],
  );

  const query = useQuery({
    queryKey: [...AISHA_LEDGER_QUERY_KEY, params],
    queryFn: () => getAishaLedger(params),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  const handlePageChange = useCallback((page: number) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  }, []);

  const handleFilterChange = useCallback((newFilters: AishaLedgerFilters) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }, []);

  const hasActiveFilters = useMemo(
    () =>
      filters.userId !== undefined ||
      !!filters.userName ||
      !!filters.userEmail ||
      !!filters.startDate ||
      !!filters.endDate,
    [filters],
  );

  return {
    data: query.data?.data ?? [],
    pagination: query.data?.pagination ?? {
      currentPage: pagination.currentPage,
      itemsPerPage: pagination.itemsPerPage,
      totalItems: 0,
      totalPages: 0,
    },
    filters,
    hasActiveFilters,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    handlePageChange,
    handleFilterChange,
    clearFilters,
  };
};

/**
 * Hook for AishaLedger summary data for a specific user.
 */
export const useAishaLedgerSummary = (userId: number | undefined) => {
  const query = useQuery({
    queryKey: [...AISHA_LEDGER_QUERY_KEY, "summary", userId],
    queryFn: () => getAishaLedgerSummary(userId),
    enabled: userId !== undefined,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  return {
    summary: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
