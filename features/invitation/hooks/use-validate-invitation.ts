import { useQuery } from "@tanstack/react-query";
import { validateInvitation } from "../services/invitation.service";
import { InvitationValidationResponse } from "../types/invitation.types";

export const useValidateInvitation = (token: string | null) => {
  const query = useQuery<InvitationValidationResponse>({
    queryKey: ["invitation-validation", token],
    queryFn: async () => {
      if (!token) {
        throw new Error("No invitation token provided");
      }
      return await validateInvitation(token);
    },
    enabled: !!token, // Only run query if token exists
    retry: false, // Don't retry on error (invalid tokens should fail immediately)
  });

  return {
    invitation: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
};
