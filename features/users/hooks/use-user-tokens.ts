import { useQuery } from "@tanstack/react-query";
import { getUserPageTokens, getUserSocialTokens } from "../services/user-tokens.service";
import type { PageTokensParams, SocialTokensParams } from "../types/user-tokens.types";

export const useUserPageTokens = (params: PageTokensParams) => {
  const query = useQuery({
    queryKey: ["user-page-tokens", params],
    queryFn: async () => {
      const response = await getUserPageTokens(params);
      return response.data;
    },
    enabled: !!params.userId,
    staleTime: 0,
  });

  return {
    pageTokens: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useUserSocialTokens = (params: SocialTokensParams) => {
  const query = useQuery({
    queryKey: ["user-social-tokens", params],
    queryFn: async () => {
      const response = await getUserSocialTokens(params);
      return response.data;
    },
    enabled: !!params.userId,
    staleTime: 0,
  });

  return {
    socialTokens: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
