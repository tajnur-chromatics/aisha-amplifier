"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getPagePreferences } from "../services/page-preference.service";
import { PaginationHeader } from "../types";

/**
 * Hook to fetch page preferences for a brand with pagination
 */
export const usePagePreferences = (brandId?: number) => {
  const [pagination, setPagination] = useState<Partial<PaginationHeader>>({
    currentPage: 1,
    itemsPerPage: 10,
  });

  const query = useQuery({
    queryKey: [
      "page-preferences",
      brandId,
      pagination.currentPage,
      pagination.itemsPerPage,
    ],
    queryFn: () =>
      getPagePreferences({
        PageNumber: pagination.currentPage,
        PageSize: pagination.itemsPerPage,
        brandId,
      }),
    enabled: !!brandId,
  });

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  };

  const handlePageSizeChange = (pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      itemsPerPage: pageSize,
      currentPage: 1,
    }));
  };

  return {
    data: query.data?.data,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    handlePageChange,
    handlePageSizeChange,
  };
};
