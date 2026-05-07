/**
 * Hook for fetching a single ticket by ID
 * GET /Ticket/{id}
 */
import { useQuery } from "@tanstack/react-query";
import { getTicketById } from "../services/ticket.service";

export const useTicket = (ticketId: number | undefined) => {
  return useQuery({
    queryKey: ["ticket", ticketId],
    queryFn: () => getTicketById(ticketId!),
    enabled: !!ticketId,
  });
};
