/**
 * Hook for fetching ticket messages list with pagination
 * GET /TicketMessage
 */
import { useQuery } from "@tanstack/react-query";
import { getTicketMessages } from "../services/ticket-message.service";
import { TicketMessagesQueryParams } from "../types";

export const useTicketMessages = (params: TicketMessagesQueryParams) => {
  return useQuery({
    queryKey: ["ticket-messages", params],
    queryFn: () => getTicketMessages(params),
    enabled: !!params.TicketId,
  });
};
