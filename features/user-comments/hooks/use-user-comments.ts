"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getUserComments } from "../services/user-comments.service";
import { UserCommentsParams } from "../types";

interface UseUserCommentsOptions {
  aiGeneratedPostId: number | null;
  customGeneratorPublishSchedulerId?: number | null;
  initialPageSize?: number;
  enabled?: boolean;
}

export const useUserComments = ({
  aiGeneratedPostId,
  customGeneratorPublishSchedulerId,
  initialPageSize = 50,
  enabled = true,
}: UseUserCommentsOptions) => {
  const [pagination, setPagination] = useState({
    PageNumber: 1,
    PageSize: initialPageSize,
  });

  // Use aiGeneratedPostId if available, otherwise fallback to customGeneratorPublishSchedulerId
  const hasValidId = !!aiGeneratedPostId || !!customGeneratorPublishSchedulerId;

  const params: UserCommentsParams = {
    ...pagination,
    AiGeneratedPostId: aiGeneratedPostId || undefined,
    customGeneratorPublishSchedulerId: !aiGeneratedPostId ? (customGeneratorPublishSchedulerId || undefined) : undefined,
  };

  const query = useQuery({
    queryKey: ["user-comments", aiGeneratedPostId, customGeneratorPublishSchedulerId, pagination],
    queryFn: () => getUserComments(params),
    enabled: enabled && hasValidId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({
      ...prev,
      PageNumber: page,
    }));
  };

  const handlePageSizeChange = (pageSize: number) => {
    setPagination({
      PageNumber: 1, // Reset to first page when changing page size
      PageSize: pageSize,
    });
  };

  const loadMore = () => {
    if (query.data?.pagination) {
      const { currentPage, totalPages } = query.data.pagination;
      if (currentPage < totalPages) {
        handlePageChange(currentPage + 1);
      }
    }
  };

  const hasMore =
    query.data?.pagination &&
    query.data.pagination.currentPage < query.data.pagination.totalPages;

  return {
    comments: query.data?.data || [],
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    handlePageChange,
    handlePageSizeChange,
    loadMore,
    hasMore,
  };
};
