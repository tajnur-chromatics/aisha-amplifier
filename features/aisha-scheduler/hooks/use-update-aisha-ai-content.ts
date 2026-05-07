"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { updateAishaAIContent } from "../services/aisha-scheduler.service";
import type { AishaScheduler } from "../types";
import { UpdateAishaAIContentRequest } from "../types";

export const useUpdateAishaAIContent = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: UpdateAishaAIContentRequest) => updateAishaAIContent(request),
    onSuccess: (_data, variables) => {
      // Immediately update the sidebar post detail cache so user sees changes without waiting for refetch
      queryClient.setQueriesData({ queryKey: ["aisha-scheduler"] }, (old: AishaScheduler | undefined) => {
        if (!old || old.bentoAIContentId !== variables.bentoAIContentId) return old;
        return {
          ...old,
          content: {
            ...old.content,
            textContent: variables.textContent,
            mediaUrl: variables.mediaUrl || old.content?.mediaUrl,
          },
        };
      });

      // Background refetch for consistency
      queryClient.invalidateQueries({ queryKey: ["aisha-scheduler"] });
      queryClient.invalidateQueries({ queryKey: ["aisha-schedulers"] });
      queryClient.invalidateQueries({ queryKey: ["content-hub-analytics"], exact: false });
      toast.success("Content updated successfully");
    },
    onError: (error) => {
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
