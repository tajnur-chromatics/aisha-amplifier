"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { improveContent } from "../services/aisha-scheduler.service";
import { ImproveContentRequest } from "../types";

export const useImproveContent = () => {
  const mutation = useMutation({
    mutationFn: (request: ImproveContentRequest) => improveContent(request),
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to improve content";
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
    data: mutation.data,
    reset: mutation.reset,
  };
};
