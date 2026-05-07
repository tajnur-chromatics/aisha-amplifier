"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePagePreference } from "../services/page-preference.service";
import { UpdatePagePreferenceRequest } from "../types";
import { toast } from "sonner";

/**
 * Hook to update an existing page preference
 */
export const useUpdatePagePreference = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdatePagePreferenceRequest) =>
      updatePagePreference(request),
    onSuccess: (_data, variables) => {
      toast.success("Page preference updated successfully");
      queryClient.invalidateQueries({ queryKey: ["page-preferences"] });
      queryClient.invalidateQueries({
        queryKey: ["page-preference", variables.pagePreferenceId],
      });
    },
    onError: () => {
      toast.error("Failed to update page preference");
    },
  });
};
