"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getAiGeneratedPosts } from "../services/ai-generated-posts.service";
import { AiGeneratedPostsParams, PaginationHeader } from "../types";

export const useAiGeneratedPosts = (initialParams?: AiGeneratedPostsParams) => {
  const [params, setParams] = useState<AiGeneratedPostsParams | undefined>(initialParams);
  const [pagination, setPagination] = useState<Partial<PaginationHeader>>({
    currentPage: 1,
    itemsPerPage: 10,
  });

  // Update params when initialParams changes
  const serializedParams = JSON.stringify(initialParams);
  useEffect(() => {
    setParams(initialParams);
    setPagination((prev) => ({
      ...prev,
      currentPage: 1, // Reset to page 1 when params change
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serializedParams]);

  const query = useQuery({
    queryKey: ["ai-generated-posts", params, pagination.currentPage, pagination.itemsPerPage],
    queryFn: () => getAiGeneratedPosts(params, pagination),
    staleTime: 5 * 60 * 1000,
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
      currentPage: 1, // Reset to first page when changing page size
    }));
  };

  const handleFilterChange = (newParams: AiGeneratedPostsParams) => {
    setParams(newParams);
    setPagination((prev) => ({
      ...prev,
      currentPage: 1, // Reset to first page when changing filters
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
    handleFilterChange,
  };
};
