/**
 * Hook for deleting a ticket
 * DELETE /Ticket/{id}
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { deleteTicket } from "../services/ticket.service";

export const useDeleteTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ticketId: number) => deleteTicket(ticketId),
    onSuccess: (_data, ticketId) => {
      // Remove the specific ticket from cache and invalidate the list
      queryClient.removeQueries({ queryKey: ["ticket", ticketId] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });

      // Show success toast
      toast.success("Ticket deleted successfully");
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(message || "Failed to delete ticket");
    },
  });
};
