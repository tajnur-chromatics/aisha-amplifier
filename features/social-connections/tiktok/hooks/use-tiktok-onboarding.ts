"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { useTikTokAuth } from "./use-tiktok-auth";
import { useTikTokConnectionStatus } from "./use-tiktok-connection-status";
import { useTikTokExpiryStatus } from "./use-tiktok-expiry-status";

const TIKTOK_ONBOARDING_STEPS = {
  1: { id: 1, name: "Connect Account", key: "connect-account" },
  2: { id: 2, name: "Collect Data", key: "collect-data" },
} as const;

const MAX_STEP = 2;

export const useTikTokOnboarding = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: connectionStatus, isLoading: isLoadingConnection } =
    useTikTokConnectionStatus();
  const authMutation = useTikTokAuth();
  const expiryStatus = useTikTokExpiryStatus(connectionStatus);

  const isConnected = connectionStatus?.isConnected ?? false;

  // Get current step from URL, default to 1
  const currentStep = useMemo(() => {
    const stepParam = searchParams.get("step");
    const step = stepParam ? parseInt(stepParam, 10) : 1;
    return step >= 1 && step <= MAX_STEP ? step : 1;
  }, [searchParams]);

  // Navigate to a specific step
  const navigateToStep = useCallback(
    (step: number) => {
      if (step >= 1 && step <= MAX_STEP) {
        router.push(`/social-studio/tiktok/onboarding?step=${step}`);
      }
    },
    [router]
  );

  // Go to next step
  const goToNextStep = useCallback(() => {
    if (currentStep < MAX_STEP) {
      navigateToStep(currentStep + 1);
    }
  }, [currentStep, navigateToStep]);

  // Go to previous step
  const goToPreviousStep = useCallback(() => {
    if (currentStep > 1) {
      navigateToStep(currentStep - 1);
    }
  }, [currentStep, navigateToStep]);

  // Check if user can access a specific step
  const canAccessStep = useCallback(
    (step: number) => {
      // Step 1 is always accessible
      if (step === 1) return true;

      // If connection is expired, only step 1 is accessible
      if (expiryStatus.hasAnyExpiry) {
        return false;
      }

      // Step 2 requires TikTok connection
      if (step === 2 && !isConnected) {
        return false;
      }

      return true;
    },
    [isConnected, expiryStatus.hasAnyExpiry]
  );

  // Handle connect account action
  const handleConnect = useCallback(() => {
    authMutation.mutate(undefined, {
      onSuccess: () => {
        // Navigate to step 2 after successful connection
        navigateToStep(2);
      },
    });
  }, [authMutation, navigateToStep]);

  return {
    // Step management
    currentStep,
    navigateToStep,
    goToNextStep,
    goToPreviousStep,
    canAccessStep,
    maxStep: MAX_STEP,
    steps: TIKTOK_ONBOARDING_STEPS,

    // Connection status
    isConnected,
    isLoadingConnection,
    connectionStatus,

    // Expiry status
    expiryStatus,

    // Actions
    handleConnect,

    // Auth state
    isAuthenticating: authMutation.isPending,
  };
};
