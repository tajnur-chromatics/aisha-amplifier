"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { UserProfileResponse } from "@/features/profile/types";

export const useUserProfile = () => {
  const query = useQuery<UserProfileResponse>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      const response = await api.get<UserProfileResponse>(
        "/account/currentuser"
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    profile: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
