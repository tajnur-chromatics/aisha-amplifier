"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteBrand } from "../services/brand.service";

export const useDeleteBrand = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (brandId: number) => deleteBrand(brandId),
    onSuccess: (_, brandId) => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      queryClient.removeQueries({
        queryKey: ["brand", brandId],
      });
      toast.success("Brand deleted successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to delete brand";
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
