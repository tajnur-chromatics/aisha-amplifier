"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { getAdminCreditUsageSummary, getCreditUsageSummary } from "@/features/billing/services/billing-service";
import {
  CreditUsageSummaryPaginationHeader,
  CreditUsageSummaryParams,
  OperationGroup,
  TransactionType,
} from "@/features/billing/types/credit-usage-summary-types";

export const CREDIT_USAGE_SUMMARY_QUERY_KEY = ["credit-usage-summary"] as const;

export interface CreditUsageSummaryFilters {
  brandId?: number;
  userPageTokenId?: number;
  transactionType?: TransactionType;
  operationGroup?: OperationGroup;
  startDate?: string;
  endDate?: string;
}

export const useCreditUsageSummary = (initialPageSize = 10, userId?: number) => {
  const [pagination, setPagination] = useState<
    Pick<CreditUsageSummaryPaginationHeader, "currentPage" | "itemsPerPage">
  >({
    currentPage: 1,
    itemsPerPage: initialPageSize,
  });

  const [filters, setFilters] = useState<CreditUsageSummaryFilters>({});

  const params = useMemo<CreditUsageSummaryParams>(
    () => ({
      PageNumber: pagination.currentPage,
      PageSize: pagination.itemsPerPage,
      ...(userId !== undefined && { UserId: userId }),
      ...(filters.brandId !== undefined && { BrandId: filters.brandId }),
      ...(filters.userPageTokenId !== undefined && { UserPageTokenId: filters.userPageTokenId }),
      ...(filters.transactionType !== undefined && { TransactionType: filters.transactionType }),
      ...(filters.operationGroup !== undefined && { OperationGroup: filters.operationGroup }),
      ...(filters.startDate && { StartDate: filters.startDate }),
      ...(filters.endDate && { EndDate: filters.endDate }),
    }),
    [pagination.currentPage, pagination.itemsPerPage, filters, userId],
  );

  const query = useQuery({
    queryKey: [...CREDIT_USAGE_SUMMARY_QUERY_KEY, ...(userId !== undefined ? ["admin", userId] : []), params],
    queryFn: () => (userId !== undefined ? getAdminCreditUsageSummary(userId, params) : getCreditUsageSummary(params)),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  const handlePageChange = useCallback((page: number) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPagination({ currentPage: 1, itemsPerPage: size });
  }, []);

  const handleFilterChange = useCallback((newFilters: CreditUsageSummaryFilters) => {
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
      filters.operationGroup !== undefined ||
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
