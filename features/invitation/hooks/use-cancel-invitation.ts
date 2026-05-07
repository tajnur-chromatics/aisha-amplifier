import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { cancelInvitation } from "../services/invitation.service";

export const useCancelInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => cancelInvitation(id),
    onSuccess: (response) => {
      toast.success(response.message || "Invitation cancelled successfully");
      // Invalidate invitations list to refetch
      queryClient.invalidateQueries({ queryKey: ["invitations"] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to cancel invitation");
    },
  });
};
