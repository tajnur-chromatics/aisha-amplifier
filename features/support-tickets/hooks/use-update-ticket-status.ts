/**
 * Hook for updating ticket status
 * PATCH /Ticket/update-status
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTicketStatus } from "../services/ticket.service";
import { UpdateTicketStatusRequest } from "../types";

export const useUpdateTicketStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateTicketStatusRequest) => updateTicketStatus(data),
    onSuccess: (_data, variables) => {
      // Invalidate both the specific ticket and the tickets list
      queryClient.invalidateQueries({ queryKey: ["ticket", variables.ticketId] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};
