"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPagePreference } from "../services/page-preference.service";
import { CreatePagePreferenceRequest } from "../types";
import { toast } from "sonner";

/**
 * Hook to create a new page preference
 */
export const useCreatePagePreference = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreatePagePreferenceRequest) =>
      createPagePreference(request),
    onSuccess: () => {
      toast.success("Page preference created successfully");
      queryClient.invalidateQueries({ queryKey: ["page-preferences"] });
    },
    onError: () => {
      toast.error("Failed to create page preference");
    },
  });
};
