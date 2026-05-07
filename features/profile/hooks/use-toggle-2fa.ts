"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/services/api";
import { TwoFactorToggleResponse, ProfileErrorResponse } from "@/features/profile/types";

export const useToggle2FA = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    TwoFactorToggleResponse,
    ProfileErrorResponse,
    void
  >({
    mutationFn: async () => {
      const response = await api.put<TwoFactorToggleResponse>(
        "/account/toggle-two-factor-authentication"
      );
      return response.data;
    },
    onSuccess: (data) => {
      const message = data.message || "Two-factor authentication status updated";
      toast.success(message);

      // Invalidate the user profile query to refresh the 2FA status
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message ||
        "Failed to toggle two-factor authentication. Please try again.";

      toast.error(errorMessage);
    },
  });

  return {
    toggle2FA: () => mutation.mutate(),
    isToggling: mutation.isPending,
    error: mutation.error,
  };
};