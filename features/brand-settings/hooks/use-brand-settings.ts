"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export function useBrandSettings() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentStep = Number(searchParams.get("step")) || 1;

  const navigateToStep = useCallback(
    (step: number) => {
      router.push(`settings?step=${step}`);
    },
    [router],
  );

  const goToNextStep = useCallback(() => {
    if (currentStep < 4) {
      navigateToStep(currentStep + 1);
    }
  }, [currentStep, navigateToStep]);

  const goToPreviousStep = useCallback(() => {
    if (currentStep > 1) {
      navigateToStep(currentStep - 1);
    }
  }, [currentStep, navigateToStep]);

  return {
    currentStep,
    navigateToStep,
    goToNextStep,
    goToPreviousStep,
  };
}
