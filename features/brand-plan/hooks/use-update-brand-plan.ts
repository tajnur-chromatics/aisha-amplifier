"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateBrandPlan } from "../services/brand-plan.service";
import type { BrandPlan } from "../types";

export const useUpdateBrandPlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BrandPlan) => updateBrandPlan(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["brand-plans", variables.brandId],
      });
    },
  });
};
