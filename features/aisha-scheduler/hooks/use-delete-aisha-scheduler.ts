"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getErrorMessage } from "@/utils/error";
import { deleteAishaScheduler } from "../services/aisha-scheduler.service";

export const useDeleteAishaScheduler = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (bentoSchedulerId: number) => deleteAishaScheduler(bentoSchedulerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["aisha-schedulers"] });
      queryClient.invalidateQueries({ queryKey: ["recentAiActivity"] });
      queryClient.invalidateQueries({ queryKey: ["schedulesByContentId"] });
      toast.success("Schedule deleted successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to delete schedule");
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
};
