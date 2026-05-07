"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getErrorMessage } from "@/utils/error";
import { updateAishaSchedulerStatus } from "../services/aisha-scheduler.service";
import type { UpdateAishaSchedulerStatusRequest } from "../types";
import { AishaSchedulerStatus } from "../types";

export const useUpdateAishaSchedulerStatus = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: UpdateAishaSchedulerStatusRequest) => updateAishaSchedulerStatus(request),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["aisha-schedulers"] });
      queryClient.invalidateQueries({ queryKey: ["recentAiActivity"] });
      queryClient.invalidateQueries({ queryKey: ["schedulesByContentId"] });
      const label =
        variables.status === AishaSchedulerStatus.Scheduled
          ? "Draft approved — post is now scheduled"
          : "Schedule cancelled — post moved to drafts";
      toast.success(label);
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to update post status");
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};
