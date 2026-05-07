"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getAishaSchedulers } from "../services/aisha-scheduler.service";
import { AishaSchedulerParams, PaginationHeader } from "../types";

export const useAishaSchedulers = (initialParams?: AishaSchedulerParams, enabled?: boolean) => {
  const [params, setParams] = useState<AishaSchedulerParams | undefined>(initialParams);
  const [pagination, setPagination] = useState<Partial<PaginationHeader>>({
    currentPage: 1,
    itemsPerPage: 15,
  });

  useEffect(() => {
    setParams(initialParams);
    setPagination((prev) => ({
      ...prev,
      currentPage: 1,
    }));
    //eslint-disable-next-line react-hooks/exhaustive-deps -- We only want to reset params when initialParams change, not on every render
  }, [
    initialParams?.Platform,
    initialParams?.Status,
    initialParams?.ContentType,
    initialParams?.TriggeredFrom,
    initialParams?.UserPageTokenId,
    initialParams?.BrandId,
    initialParams?.FromDate,
    initialParams?.ToDate,
    initialParams?.OrderBy,
  ]);

  const query = useQuery({
    queryKey: [
      "aisha-schedulers",
      params?.Platform,
      params?.Status,
      params?.ContentType,
      params?.TriggeredFrom,
      params?.UserPageTokenId,
      params?.BrandId,
      params?.FromDate,
      params?.ToDate,
      params?.OrderBy,
      pagination.currentPage,
      pagination.itemsPerPage,
    ],
    queryFn: () => getAishaSchedulers(params, pagination),
    enabled: enabled ?? true,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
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

  const handleFilterChange = (newParams: AishaSchedulerParams) => {
    setParams(newParams);
    setPagination((prev) => ({
      ...prev,
      currentPage: 1,
    }));
  };

  return {
    data: query.data?.data,
    pagination: query.data?.pagination,
    isLoading: query.isLoading || query.isFetching || query.isPending || query?.isRefetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    handlePageChange,
    handlePageSizeChange,
    handleFilterChange,
  };
};
