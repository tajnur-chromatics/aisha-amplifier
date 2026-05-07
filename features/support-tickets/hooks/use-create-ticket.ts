/**
 * Hook for creating a new ticket
 * POST /Ticket
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { createTicket } from "../services/ticket.service";
import { CreateTicketRequest } from "../types";

export const useCreateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTicketRequest) => createTicket(data),
    onSuccess: (response) => {
      // Invalidate tickets list to refetch with new ticket
      queryClient.invalidateQueries({ queryKey: ["tickets"] });

      // Show success toast with backend message
      toast.success(response.message);
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(message || "Failed to create ticket");
    },
  });
};
