"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AdminUsersFilters,
  PaginationMetadata,
  TriggerPostTopUpResponse,
  UnlockUserResponse,
  UserDetail,
  UserListItem,
} from "@/features/users/types";
import { api } from "@/services/api";

// Hook for paginated users list with filtering
export const useUsers = (filters: AdminUsersFilters) => {
  const query = useQuery<{
    users: UserListItem[];
    pagination: PaginationMetadata | null;
  }>({
    queryKey: ["admin-users", filters],
    queryFn: async () => {
      // Build query parameters object
      const params: Record<string, string | number | boolean | string[]> = {
        PageNumber: filters.PageNumber,
        PageSize: filters.PageSize,
      };

      // Add optional filters only if they have values
      if (filters.Email) params.Email = filters.Email;
      if (filters.Name) params.Name = filters.Name;
      if (filters.Country) params.Country = filters.Country;
      if (filters.Status && filters.Status !== "All") {
        params.Status = filters.Status === "true";
      }
      if (filters.LoginMethods && filters.LoginMethods.length > 0) {
        // Send each login method as a separate query parameter
        params.LoginMethods = filters.LoginMethods;
      }
      if (filters.IsLockedOut && filters.IsLockedOut !== "All") {
        params.IsLockedOut = filters.IsLockedOut === "true";
      }

      const response = await api.get<UserListItem[]>(`/AdminUser`, {
        params,
        paramsSerializer: {
          indexes: null, // Uses array format: ?LoginMethods=facebook&LoginMethods=instagram
        },
      });

      // Extract pagination from headers
      const paginationHeader = response.headers?.pagination;
      const pagination = paginationHeader ? JSON.parse(paginationHeader) : null;

      return {
        users: response.data,
        pagination,
      };
    },
  });

  return {
    users: query.data?.users,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

// Hook for single user detail
export const useUser = (id: number) => {
  const query = useQuery<UserDetail>({
    queryKey: ["admin-user", id],
    queryFn: async () => {
      const response = await api.get<UserDetail>(`/AdminUser/${id}`);
      return response.data;
    },
    enabled: !!id,
  });

  return {
    user: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};

// AI Generated Posts with Pagination
export const useUserGeneratedPost = (
  userId: number,
  platform: string,
  pageNumber: number = 1,
  pageSize: number = 10,
  published?: boolean,
) => {
  const query = useQuery({
    queryKey: ["admin-user-generated-posts", userId, platform, pageNumber, pageSize, published],
    queryFn: async () => {
      const params: Record<string, string | number | boolean> = {
        UserId: userId,
        Platform: platform,
        PageNumber: pageNumber,
        PageSize: pageSize,
      };

      if (published !== undefined) {
        params.Published = published;
      }

      const response = await api.get(`/AdminUser/GetUsersAiGeneratedPosts`, {
        params,
      });

      // Parse pagination from response headers
      const paginationHeader = response.headers["pagination"];
      const pagination = paginationHeader ? JSON.parse(paginationHeader) : null;

      return {
        posts: response.data,
        pagination,
      };
    },
    enabled: !!userId,
    staleTime: 0,
  });

  return {
    posts: query.data?.posts,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};

// Trigger Post Top-Up Manually
export const useTriggerPostTopUp = () => {
  return useMutation({
    mutationFn: async (userId: number): Promise<TriggerPostTopUpResponse> => {
      const response = await api.post<TriggerPostTopUpResponse>(`/AdminUser/TriggerPostTopUpManuallyByUserId`, {
        userId,
      });
      return response.data;
    },
  });
};

// Unlock User
export const useUnlockUser = () => {
  return useMutation({
    mutationFn: async (userId: number): Promise<UnlockUserResponse> => {
      const response = await api.put<UnlockUserResponse>(`/AdminUser/unlock-user/${userId}`);
      return response.data;
    },
  });
};

// Set Onboarding Step
export const useSetOnboardingStep = () => {
  return useMutation({
    mutationFn: async ({ userId, targetStep }: { userId: number; targetStep: number }): Promise<void> => {
      await api.put(`/adminuser/onboarding-step`, { userId, targetStep });
    },
  });
};
