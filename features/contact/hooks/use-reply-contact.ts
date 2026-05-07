import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { replyContact } from "../services/admin-contact.service";

export const useReplyContact = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reply }: { id: number; reply: string }) => replyContact({ id, reply, responderId: 0 }),
    onSuccess: () => {
      toast.success("Reply sent successfully");
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to send reply");
    },
  });
};
