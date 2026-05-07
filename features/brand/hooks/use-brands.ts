"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getBrands } from "../services/brand.service";
import { BrandsParams, PaginationHeader } from "../types";

export const useBrands = (initialParams?: BrandsParams, options?: { enabled?: boolean }) => {
  const [pagination, setPagination] = useState<Partial<PaginationHeader>>({
    currentPage: initialParams?.PageNumber || 1,
    itemsPerPage: initialParams?.PageSize || 10,
  });

  const query = useQuery({
    queryKey: ["brands", pagination.currentPage, pagination.itemsPerPage],
    queryFn: () =>
      getBrands({
        PageNumber: pagination.currentPage,
        PageSize: pagination.itemsPerPage,
      }),
    enabled: options?.enabled ?? true,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({
      ...prev,
      currentPage: page,
    }));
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
    isFetching: query.isFetching,
    isSuccess: query.isSuccess,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    handlePageChange,
    handlePageSizeChange,
  };
};
