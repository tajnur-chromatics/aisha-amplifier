/**
 * Hook for fetching tickets list with pagination and filtering
 * GET /Ticket
 */
import { useQuery } from "@tanstack/react-query";
import { getTickets } from "../services/ticket.service";
import { TicketsQueryParams } from "../types";

export const useTickets = (params?: TicketsQueryParams) => {
  return useQuery({
    queryKey: ["tickets", params],
    queryFn: () => getTickets(params),
  });
};
