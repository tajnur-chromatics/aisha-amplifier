"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAishaAIContent } from "../services/aisha-scheduler.service";
import { CreateAishaAIContentRequest } from "../types";

export const useCreateAishaAIContent = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: CreateAishaAIContentRequest) =>
      createAishaAIContent(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["aisha-schedulers"] });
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
