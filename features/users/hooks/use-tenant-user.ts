"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/services/api";
import { TenantUser, UpdateTenantUserRequest } from "@/features/users/types/tenant-user";
import { toast } from "sonner";

// Hook to fetch tenant user by ID
export const useTenantUser = (userId: number | undefined) => {
  const query = useQuery<TenantUser | null>({
    queryKey: ["tenant-user", userId],
    queryFn: async () => {
      if (!userId) return null;
      const response = await api.get<TenantUser>(`/TenantUser/${userId}`);
      return response.data;
    },
    enabled: !!userId,
  });

  return {
    tenantUser: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};

// Hook to update tenant user
export const useUpdateTenantUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateTenantUserRequest) => {
      await api.put("/TenantUser", data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tenant-user", variables.userId] });
      toast.success("User settings updated successfully");
    },
    onError: () => {
      toast.error("Failed to update user settings");
    },
  });
};
