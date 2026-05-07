/**
 * Hook for fetching ticket messages with infinite scroll
 * GET /TicketMessage
 * Loads messages page by page, accumulating all fetched messages
 */
import { useInfiniteQuery } from "@tanstack/react-query";
import { getTicketMessages } from "../services/ticket-message.service";
import type { TicketMessagesQueryParams } from "../types";

export const useInfiniteTicketMessages = (params: Omit<TicketMessagesQueryParams, "PageNumber">) => {
  const pageSize = params.PageSize || 20;

  const query = useInfiniteQuery({
    queryKey: ["ticket-messages-infinite", params.TicketId, pageSize],
    queryFn: async ({ pageParam = 1 }) => {
      return getTicketMessages({
        TicketId: params.TicketId,
        PageNumber: pageParam,
        PageSize: pageSize,
      });
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    enabled: !!params.TicketId,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  const allMessages = query.data?.pages.flatMap((page) => page.data) || [];
  const lastPage = query.data?.pages[query.data.pages.length - 1];

  return {
    messages: allMessages,
    pagination: lastPage?.pagination,
    totalCount: lastPage?.pagination?.totalItems || 0,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    error: query.error,
    refetch: query.refetch,
  };
};
