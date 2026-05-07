"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { useConnectionStatus } from "@/features/social-connections/facebook/hooks/use-connection-status";
import { useExpiryStatus } from "@/features/social-connections/facebook/hooks/use-expiry-status";
import { useFacebookAuth } from "@/features/social-connections/facebook/hooks/use-facebook-auth";
import { useFacebookPrerequisitesModal } from "@/features/social-connections/facebook/hooks/use-facebook-prerequisites-modal";

// All onboarding steps (4 steps total)
const ALL_ONBOARDING_STEPS = {
  1: { id: 1, name: "Connect Account", key: "connect-account" },
  2: { id: 2, name: "Connect Page", key: "connect-page" },
  3: { id: 3, name: "Configure Preferences", key: "configure-preferences" },
  4: { id: 4, name: "Collect Data", key: "collect-data" },
} as const;

// Export for backwards compatibility
export const ONBOARDING_STEPS = ALL_ONBOARDING_STEPS;

interface UseFacebookInstagramOnboardingOptions {
  onFacebookAuthSuccess?: () => void;
}

export const useFacebookInstagramOnboarding = (options?: UseFacebookInstagramOnboardingOptions) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const connectionStatus = useConnectionStatus();
  const expiryStatus = useExpiryStatus(connectionStatus.data);
  const prerequisitesModal = useFacebookPrerequisitesModal();

  const maxStep = 4;

  // Get current step from URL, default to 1
  const currentStep = useMemo(() => {
    const stepParam = searchParams.get("step");
    const step = stepParam ? parseInt(stepParam, 10) : 1;
    // Validate step is within bounds (max depends on user type)
    return step >= 1 && step <= maxStep ? step : 1;
  }, [searchParams, maxStep]);

  // Determine navigation callback based on current route
  const handleAuthSuccess = useCallback(() => {
    // If on /onboarding/connect, navigate to social-pages
    if (pathname === "/onboarding/connect") {
      options?.onFacebookAuthSuccess?.();
      return;
    }

    // If on /social-studio/facebook-instagram/onboarding step 1, navigate to step 2
    if (pathname === "/social-studio/facebook-instagram/onboarding" && currentStep === 1) {
      router.push("/social-studio/facebook-instagram/onboarding?step=2");
      return;
    }

    // Default: call custom callback if provided
    options?.onFacebookAuthSuccess?.();
  }, [pathname, router, options, currentStep]);

  const facebookAuth = useFacebookAuth({
    onAuthSuccess: handleAuthSuccess,
  });

  // Navigate to a specific step
  const navigateToStep = useCallback(
    (step: number) => {
      if (step >= 1 && step <= maxStep) {
        router.push(`/social-studio/facebook-instagram/onboarding?step=${step}`);
      }
    },
    [router, maxStep],
  );

  // Go to next step
  const goToNextStep = useCallback(() => {
    if (currentStep < maxStep) {
      navigateToStep(currentStep + 1);
    }
  }, [currentStep, navigateToStep, maxStep]);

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
      if (expiryStatus.isExpired) {
        return false;
      }

      // Steps 2+ require Facebook connection
      if (step >= 2 && !connectionStatus.data?.platformUserId) {
        return false;
      }

      // Additional step-specific validation can be added here
      return true;
    },
    [connectionStatus.data, expiryStatus.isExpired],
  );

  // Handle connect account action (Step 1)
  const handleConnectAccount = useCallback(() => {
    prerequisitesModal.openModal();
  }, [prerequisitesModal]);

  // Handle proceeding after prerequisites modal
  const handleProceedWithFacebookAuth = useCallback(() => {
    prerequisitesModal.closeModal();
    facebookAuth.proceedWithAuth();
  }, [prerequisitesModal, facebookAuth]);

  // Auto-advance to step 2 if already connected and on step 1 (but not expired)
  const shouldAutoAdvance = useMemo(() => {
    return currentStep === 1 && connectionStatus.data?.platformUserId && !expiryStatus.isExpired;
  }, [currentStep, connectionStatus.data, expiryStatus.isExpired]);

  return {
    // Step management
    currentStep,
    navigateToStep,
    goToNextStep,
    goToPreviousStep,
    canAccessStep,
    shouldAutoAdvance,
    maxStep,

    // Connection status
    isConnected: !!connectionStatus.data?.platformUserId,
    isLoadingConnection: connectionStatus.isLoading,
    connectionError: connectionStatus.error,

    // Expiry status
    expiryStatus,

    // Actions
    handleConnectAccount,
    handleProceedWithFacebookAuth,

    // Modal states
    prerequisitesModal,

    // Auth state
    isAuthenticating: facebookAuth.isPending,
  };
};
