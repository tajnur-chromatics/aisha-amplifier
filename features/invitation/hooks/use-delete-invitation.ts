import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { deleteInvitation } from "../services/invitation.service";

export const useDeleteInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteInvitation(id),
    onSuccess: (response) => {
      toast.success(response.message || "Invitation deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["invitations"] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to delete invitation");
    },
  });
};
