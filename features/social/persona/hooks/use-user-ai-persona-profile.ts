"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/services/api";
import {
  UserAiPersonaProfile,
  UserAiPersonaProfileListParams,
  UpdateUserAiPersonaProfileRequest,
  ApiResponse,
  PaginationMetadata,
} from "@/features/social/persona/types/persona-profile-types";
import { toast } from "sonner";

// Hook to fetch user AI persona profiles list
export const useUserAiPersonaProfiles = (params: UserAiPersonaProfileListParams) => {
  const query = useQuery<{
    profiles: UserAiPersonaProfile[];
    pagination: PaginationMetadata | null;
  }>({
    queryKey: ["user-ai-persona-profiles", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      searchParams.append("PageNumber", params.pageNumber.toString());
      searchParams.append("PageSize", params.pageSize.toString());

      if (params.userPageTokenId) {
        searchParams.append("UserPageTokenId", params.userPageTokenId.toString());
      }

      const response = await api.get<UserAiPersonaProfile[]>(
        `/UserAiPersonaProfile?${searchParams.toString()}`
      );

      const paginationHeader = response.headers?.pagination;
      const pagination = paginationHeader ? JSON.parse(paginationHeader) : null;

      return {
        profiles: response.data,
        pagination,
      };
    },
    enabled: !!params.userPageTokenId,
  });

  return {
    profiles: query.data?.profiles,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};

// Hook to fetch single user AI persona profile by ID
export const useUserAiPersonaProfile = (id: number | undefined) => {
  const query = useQuery<UserAiPersonaProfile | null>({
    queryKey: ["user-ai-persona-profile", id],
    queryFn: async () => {
      if (!id) return null;
      const response = await api.get<UserAiPersonaProfile>(
        `/UserAiPersonaProfile/${id}`
      );
      return response.data;
    },
    enabled: !!id,
  });

  return {
    profile: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};

// Hook to update user AI persona profile
export const useUpdateUserAiPersonaProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateUserAiPersonaProfileRequest) => {
      const response = await api.put<ApiResponse>("/UserAiPersonaProfile", data);
      return response.data;
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["user-ai-persona-profiles"],
      });
      queryClient.invalidateQueries({
        queryKey: ["user-ai-persona-profile", variables.userAiPersonaProfileId],
      });
      toast.success(response.message || "Profile updated successfully");
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });
};


// Hook to delete user AI persona profile
export const useDeleteUserAiPersonaProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await api.delete<ApiResponse>(`/UserAiPersonaProfile/${id}`);
      return response.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ["user-ai-persona-profiles"],
      });
      toast.success(response.message || "Profile deleted successfully");
    },
    onError: () => {
      toast.error("Failed to delete profile");
    },
  });
};