/**
 * Hook for updating a ticket
 * PUT /Ticket
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { updateTicket } from "../services/ticket.service";
import { UpdateTicketRequest } from "../types";

export const useUpdateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateTicketRequest) => updateTicket(data),
    onSuccess: (_data, variables) => {
      // Invalidate both the specific ticket and the tickets list
      queryClient.invalidateQueries({ queryKey: ["ticket", variables.ticketId] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });

      // Show success toast
      toast.success("Ticket updated successfully");
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(message || "Failed to update ticket");
    },
  });
};
