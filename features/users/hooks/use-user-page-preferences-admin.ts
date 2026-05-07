import { useQuery } from "@tanstack/react-query";
import { getUserPagePreferences } from "../services/user-page-preferences.service";

export const useUserPagePreferencesAdmin = (userId: number) => {
  const query = useQuery({
    queryKey: ["user-page-preferences-admin", userId],
    queryFn: async () => {
      const response = await getUserPagePreferences(userId);
      return response.data;
    },
    enabled: !!userId,
    staleTime: 0,
  });

  return {
    preferences: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
