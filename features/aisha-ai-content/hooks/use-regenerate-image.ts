"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { regenerateImage } from "../services/aisha-ai-content.service";
import type { RegenerateImageRequest } from "../types";

export const useRegenerateImage = () => {
  const mutation = useMutation({
    mutationFn: (request: RegenerateImageRequest) => regenerateImage(request),
    // TODO: type this properly — Axios error shape varies across interceptors
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to regenerate image";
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
