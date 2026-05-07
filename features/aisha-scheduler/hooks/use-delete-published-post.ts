"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { deletePublishedPost } from "../services/aisha-scheduler.service";

export const useDeletePublishedPost = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (schedulerId: number) => deletePublishedPost(schedulerId),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["aisha-schedulers"] });
      queryClient.invalidateQueries({ queryKey: ["recentAiActivity"] });
      toast.success(response.message || "Published post deleted successfully");
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const rawMessage = error.response?.data?.message || error.message || "";
      const isRawApiError =
        !rawMessage ||
        rawMessage.includes("{") ||
        rawMessage.includes("GraphMethodException") ||
        rawMessage.includes("error_subcode");
      toast.error(
        isRawApiError
          ? "Failed to delete published post. The platform may have already removed it or permissions have changed."
          : rawMessage,
      );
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
