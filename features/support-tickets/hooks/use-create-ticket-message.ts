/**
 * Hook for creating a new ticket message
 * POST /TicketMessage
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { createTicketMessage } from "../services/ticket-message.service";
import { CreateTicketMessageRequest } from "../types";

export const useCreateTicketMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTicketMessageRequest) => createTicketMessage(data),
    onSuccess: (response, variables) => {
      // Invalidate the messages list for this ticket
      queryClient.invalidateQueries({ queryKey: ["ticket-messages", { TicketId: variables.ticketId }] });

      // Show success toast with backend message
      toast.success(response.message);
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(message || "Failed to create message");
    },
  });
};
