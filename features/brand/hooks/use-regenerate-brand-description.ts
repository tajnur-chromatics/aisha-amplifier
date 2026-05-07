"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";
import { regenerateBrandDescription } from "../services/brand.service";
import type { RegenerateBrandDescriptionResponse } from "../types";

export const useRegenerateBrandDescription = () => {
  const mutation = useMutation<RegenerateBrandDescriptionResponse, Error, { brandId: number; brandDesc: string }>({
    mutationFn: ({ brandId, brandDesc }: { brandId: number; brandDesc: string }) =>
      regenerateBrandDescription(brandId, brandDesc),
    retry: false,
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to regenerate description");
    },
  });

  return {
    regenerateAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
  };
};
