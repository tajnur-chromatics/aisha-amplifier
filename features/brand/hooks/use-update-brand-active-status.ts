"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateActiveStatus } from "../services/brand.service";
import { ActiveStatusRequest } from "../types";

export const useUpdateBrandActiveStatus = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: ActiveStatusRequest) => updateActiveStatus(request),
    onSuccess: (_, request) => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      request.brandIds.forEach((brandId) => {
        queryClient.invalidateQueries({ queryKey: ["brand", brandId] });
      });
      toast.success(
        request.isActive
          ? "Brand activated successfully"
          : "Brand deactivated successfully"
      );
    },
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update brand status";
      toast.error(errorMessage);
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
};
