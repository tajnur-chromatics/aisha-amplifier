"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deletePagePreference } from "../services/page-preference.service";
import { toast } from "sonner";

/**
 * Hook to delete a page preference
 */
export const useDeletePagePreference = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pagePreferenceId: number) =>
      deletePagePreference(pagePreferenceId),
    onSuccess: () => {
      toast.success("Page preference deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["page-preferences"] });
    },
    onError: () => {
      toast.error("Failed to delete page preference");
    },
  });
};
