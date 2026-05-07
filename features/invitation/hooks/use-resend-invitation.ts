import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { resendInvitation } from "../services/invitation.service";

export const useResendInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userInvitationId: number) => resendInvitation(userInvitationId),
    onSuccess: (response) => {
      toast.success(response.message || "Invitation resent successfully");
      queryClient.invalidateQueries({ queryKey: ["invitations"] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to resend invitation");
    },
  });
};
