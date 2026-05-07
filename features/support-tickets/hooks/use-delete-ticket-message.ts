/**
 * Hook for deleting a ticket message
 * DELETE /TicketMessage/{id}
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { deleteTicketMessage } from "../services/ticket-message.service";

export const useDeleteTicketMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: number) => deleteTicketMessage(messageId),
    onSuccess: (_data, messageId) => {
      // Get the ticketId from the query cache to invalidate the correct query
      const queries = queryClient.getQueriesData({ queryKey: ["ticket-messages"] });
      queries.forEach(([_queryKey, data]) => {
        if (data && typeof data === "object" && "data" in data) {
          const messagesData = data as { data: Array<{ ticketMessageId: number; ticketId: number }> };
          const messages = messagesData.data;
          const message = messages?.find((m) => m.ticketMessageId === messageId);
          if (message) {
            queryClient.invalidateQueries({ queryKey: ["ticket-messages", { TicketId: message.ticketId }] });
          }
        }
      });

      // Show success toast
      toast.success("Message deleted successfully");
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      toast.error(message || "Failed to delete message");
    },
  });
};
