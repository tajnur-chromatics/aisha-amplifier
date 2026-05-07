"use client";
import { useQuery } from "@tanstack/react-query";
import { getAishaAIContents } from "../services/aisha-ai-contents.service";
import { AishaAIContent, AishaAIContentsPagination, AishaAIContentsParams } from "../types/aisha-ai-contents.types";

export const useAishaAIContents = (params: AishaAIContentsParams) => {
  const query = useQuery<{
    contents: AishaAIContent[];
    pagination: AishaAIContentsPagination | null;
  }>({
    queryKey: ["aisha-ai-contents", params],
    queryFn: async () => {
      const response = await getAishaAIContents(params);

      // Extract pagination from headers
      const paginationHeader = response.headers?.pagination;
      const pagination = paginationHeader ? JSON.parse(paginationHeader) : null;

      return {
        contents: response.data,
        pagination,
      };
    },
    staleTime: 0,
  });

  return {
    contents: query.data?.contents,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
