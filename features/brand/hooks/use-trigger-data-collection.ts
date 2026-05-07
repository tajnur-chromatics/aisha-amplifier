"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { triggerDataCollection } from "../services/brand.service";

export const useTriggerDataCollection = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (brandId: number) => triggerDataCollection(brandId),
    onSuccess: (_, brandId) => {
      queryClient.invalidateQueries({
        queryKey: ["brand", brandId, "data-collection-status"],
      });
      queryClient.invalidateQueries({
        queryKey: ["currentUser"],
        refetchType: "all",
      });
      toast.success("Data collection triggered successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to trigger data collection";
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
