import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { sendInvite } from "../services/admin-contact.service";
import { SendInviteRequest } from "../types/admin-contact.types";

export const useSendInvite = () => {
  return useMutation({
    mutationFn: (data: SendInviteRequest) => sendInvite(data),
    onSuccess: (response) => {
      toast.success(response.message || "Invitation sent successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to send invitation";
      toast.error(errorMessage);
    },
  });
};
