"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { publishInstantly } from "../services/aisha-scheduler.service";
import { PublishInstantlyRequest } from "../types";

export const usePublishInstantly = (showToast: boolean = true) => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: PublishInstantlyRequest) => publishInstantly(request),
    onSuccess: (_, variables) => {
      if (showToast) toast.success("Post published!");
      queryClient.invalidateQueries({ queryKey: ["aisha-schedulers"] });
      queryClient.invalidateQueries({ queryKey: ["schedulesByContentId", variables.contentId] });
      queryClient.invalidateQueries({ queryKey: ["recentAiActivity"] });
    },
    onError: (error: unknown) => {
      if (showToast) toast.error(getErrorMessage(error));
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    data: mutation.data,
    reset: mutation.reset,
  };
};
