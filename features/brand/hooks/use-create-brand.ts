"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { createBrand } from "../services/brand.service";
import { CreateBrandRequest } from "../types";
import { isBrandDuplicateError } from "../utils/brand-error";

export const useCreateBrand = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: CreateBrandRequest) => createBrand(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      toast.success("Brand created successfully");
    },
    onError: (error: unknown) => {
      const message = getErrorMessage(error);
      if (!isBrandDuplicateError(message)) {
        toast.error(message || "Failed to create brand");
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
    data: mutation.data,
    reset: mutation.reset,
  };
};
