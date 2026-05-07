import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { AuthUser } from "@/types/auth";
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";

const fetchCurrentUser = async (): Promise<AuthUser> => {
  const response = await api.get<AuthUser>("/account/currentuser");
  return response.data;
};

export const useCurrentUser = () => {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: fetchCurrentUser,
    enabled: ManageAuthToken.isTokenValid(),
    retry: false,
    refetchOnWindowFocus: false,
  });
};