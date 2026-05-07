/**
 * Hook for marking a ticket message as seen
 * PATCH /TicketMessage/{ticketMessageId}/seen
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markTicketMessageAsSeen } from "../services/ticket-message.service";

export const useMarkTicketMessageAsSeen = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: number) => markTicketMessageAsSeen(messageId),
    onSuccess: (_data, messageId) => {
      // Optimistically update the cache
      const queries = queryClient.getQueriesData({ queryKey: ["ticket-messages"] });
      queries.forEach(([queryKey, data]) => {
        if (data && typeof data === "object" && "data" in data) {
          const messagesData = data as { data: Array<{ ticketMessageId: number; seen: boolean }> };
          queryClient.setQueryData(queryKey, {
            ...data,
            data: messagesData.data.map((msg) => (msg.ticketMessageId === messageId ? { ...msg, seen: true } : msg)),
          });
        }
      });
    },
  });
};
