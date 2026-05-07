"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import {
  CommentAudit,
  CommentAuditListParams,
  CommentAuditPaginationMetadata,
} from "@/features/engagement-center/types/comment-audit-types";

// Hook to fetch comment audit list
export const useCommentAudits = (params: CommentAuditListParams) => {
  const query = useQuery<{
    audits: CommentAudit[];
    pagination: CommentAuditPaginationMetadata | null;
  }>({
    queryKey: ["comment-audits", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      searchParams.append("BentoCommentId", params.bentoCommentId.toString());
      searchParams.append("PageNumber", params.pageNumber.toString());
      searchParams.append("PageSize", params.pageSize.toString());

      const response = await api.get<CommentAudit[]>(
        `/BentoCommentAudit?${searchParams.toString()}`
      );

      const paginationHeader = response.headers?.pagination;
      const pagination: CommentAuditPaginationMetadata | null = paginationHeader
        ? JSON.parse(paginationHeader)
        : null;

      return {
        audits: response.data,
        pagination,
      };
    },
    enabled: !!params.bentoCommentId && params.bentoCommentId > 0,
  });

  return {
    audits: query.data?.audits,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
};

// Hook to fetch single comment audit by ID (if needed in future)
export const useCommentAudit = (id: number | undefined) => {
  const query = useQuery<CommentAudit | null>({
    queryKey: ["comment-audit", id],
    queryFn: async () => {
      if (!id) return null;
      const response = await api.get<CommentAudit>(`/BentoCommentAudit/${id}`);
      return response.data;
    },
    enabled: !!id,
  });

  return {
    audit: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};