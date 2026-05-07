import { useQuery } from "@tanstack/react-query";
import { getInvitations } from "../services/invitation.service";
import {
  UserInvitation,
  InvitationsParams,
  PaginationMetadata,
} from "../types/invitation.types";

export const useInvitations = (params: InvitationsParams) => {
  const query = useQuery<{
    invitations: UserInvitation[];
    pagination: PaginationMetadata | null;
  }>({
    queryKey: ["invitations", params],
    queryFn: async () => {
      const response = await getInvitations(params);
      const paginationHeader = response.headers?.pagination;
      const pagination = paginationHeader
        ? JSON.parse(paginationHeader)
        : null;
      return { invitations: response.data, pagination };
    },
  });

  return {
    invitations: query.data?.invitations,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
