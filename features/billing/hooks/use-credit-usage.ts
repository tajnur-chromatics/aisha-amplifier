"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { getAdminCreditUsage, getCreditUsage } from "@/features/billing/services/billing-service";
import {
  CreditUsageOperation,
  CreditUsageParams,
  PaginationHeader,
  TransactionType,
} from "@/features/billing/types/credit-usage-types";

export const CREDIT_USAGE_QUERY_KEY = ["credit-usage"] as const;

export interface CreditUsageFilters {
  brandId?: number;
  userPageTokenId?: number;
  transactionType?: TransactionType;
  operation?: CreditUsageOperation;
  startDate?: string;
  endDate?: string;
}

export const useCreditUsage = (initialPageSize = 10, userId?: number) => {
  const [pagination, setPagination] = useState<Pick<PaginationHeader, "currentPage" | "itemsPerPage">>({
    currentPage: 1,
    itemsPerPage: initialPageSize,
  });

  const [filters, setFilters] = useState<CreditUsageFilters>({});

  const params = useMemo<CreditUsageParams>(
    () => ({
      PageNumber: pagination.currentPage,
      PageSize: pagination.itemsPerPage,
      ...(filters.brandId !== undefined && { BrandId: filters.brandId }),
      ...(filters.userPageTokenId !== undefined && { UserPageTokenId: filters.userPageTokenId }),
      ...(filters.transactionType !== undefined && { TransactionType: filters.transactionType }),
      ...(filters.operation !== undefined && { Operation: filters.operation }),
      ...(filters.startDate && { StartDate: filters.startDate }),
      ...(filters.endDate && { EndDate: filters.endDate }),
    }),
    [pagination.currentPage, pagination.itemsPerPage, filters],
  );

  const query = useQuery({
    queryKey: [...CREDIT_USAGE_QUERY_KEY, ...(userId !== undefined ? ["admin", userId] : []), params],
    queryFn: () => (userId !== undefined ? getAdminCreditUsage(userId, params) : getCreditUsage(params)),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  const handlePageChange = useCallback((page: number) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPagination({ currentPage: 1, itemsPerPage: size });
  }, []);

  const handleFilterChange = useCallback((newFilters: CreditUsageFilters) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }, []);

  const hasActiveFilters = useMemo(
    () =>
      filters.brandId !== undefined ||
      filters.userPageTokenId !== undefined ||
      filters.transactionType !== undefined ||
      filters.operation !== undefined ||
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
    error: query.error,
    refetch: query.refetch,
    handlePageChange,
    handlePageSizeChange,
    handleFilterChange,
    clearFilters,
  };
};
