/**
 * Hook for updating a ticket message
 * PUT /TicketMessage
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { updateTicketMessage } from "../services/ticket-message.service";
import { UpdateTicketMessageRequest } from "../types";

export const useUpdateTicketMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateTicketMessageRequest) => updateTicketMessage(data),
    onSuccess: (_data, variables) => {
      // Invalidate the messages list for this ticket
      queryClient.invalidateQueries({ queryKey: ["ticket-messages", { TicketId: variables.ticketId }] });

      // Show success toast
      toast.success("Message updated successfully");
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(message || "Failed to update message");
    },
  });
};
