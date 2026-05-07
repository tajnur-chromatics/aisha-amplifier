"use client";

import { useMutation } from "@tanstack/react-query";

import { createCheckoutSession } from "@/features/billing/services/billing-service";
import { CreateCheckoutSessionPayload } from "@/features/billing/types/credit-package-types";

export const useCheckoutSession = () => {
  return useMutation({
    mutationFn: (payload: CreateCheckoutSessionPayload) => createCheckoutSession(payload),
    onSuccess: (data) => {
      window.location.href = data.checkoutUrl;
    },
  });
};
