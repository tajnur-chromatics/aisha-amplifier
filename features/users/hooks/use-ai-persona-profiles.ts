import { useQuery } from "@tanstack/react-query";
import { getUserAiPersonaProfiles } from "../services/ai-persona-profiles.service";

export const useUserAiPersonaProfiles = (userId: number) => {
  const query = useQuery({
    queryKey: ["user-ai-persona-profiles", userId],
    queryFn: async () => {
      const response = await getUserAiPersonaProfiles(userId);
      return response.data;
    },
    enabled: !!userId,
    staleTime: 0,
  });

  return {
    profiles: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
