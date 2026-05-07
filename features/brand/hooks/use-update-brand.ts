"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { updateBrand } from "../services/brand.service";
import { UpdateBrandRequest } from "../types";
import { isBrandDuplicateError } from "../utils/brand-error";

export const useUpdateBrand = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: UpdateBrandRequest) => updateBrand(request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      queryClient.invalidateQueries({
        queryKey: ["brand", variables.brandId],
      });
      toast.success("Changes saved!");
    },
    onError: (error: unknown) => {
      const message = getErrorMessage(error);
      if (!isBrandDuplicateError(message)) {
        toast.error(message || "Failed to update brand");
      }
    },
  });

  const errorMessage = mutation.isError ? getErrorMessage(mutation.error) : "";
  const isDuplicateError = isBrandDuplicateError(errorMessage);

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    errorMessage,
    isDuplicateError,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
};
