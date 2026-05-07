"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { onDemandGeneratePlan } from "../services/brand-plan.service";

export const useOnDemandGeneratePlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (brandId: number) => onDemandGeneratePlan(brandId),
    onSuccess: (_data, brandId) => {
      queryClient.invalidateQueries({ queryKey: ["brand-plans", brandId] });
    },
  });
};
