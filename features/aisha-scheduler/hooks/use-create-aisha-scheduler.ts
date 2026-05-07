"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { createAishaScheduler } from "../services/aisha-scheduler.service";
import { CreateAishaSchedulerRequest } from "../types";

export const useCreateAishaScheduler = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: CreateAishaSchedulerRequest) => createAishaScheduler(request),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["aisha-schedulers"] });
      queryClient.invalidateQueries({ queryKey: ["schedulesByContentId", variables.bentoAIContentId] });
      toast.success(data.message || "Schedule created successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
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
