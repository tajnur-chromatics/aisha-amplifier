/**
 * Hook for fetching a single ticket message by ID
 * GET /TicketMessage/{id}
 */
import { useQuery } from "@tanstack/react-query";
import { getTicketMessageById } from "../services/ticket-message.service";

export const useTicketMessageById = (messageId: number | null) => {
  return useQuery({
    queryKey: ["ticket-message", messageId],
    queryFn: () => getTicketMessageById(messageId!),
    enabled: !!messageId,
  });
};
