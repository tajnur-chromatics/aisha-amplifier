"use client";

// External imports
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

// Internal imports
import { ServerUnavailable } from "@/components/server-unavailable";
import { useAuth } from "@/context/auth/auth-context";
import { ONBOARDING_ACTIVE_KEY } from "@/context/brand-setup-context";
import { ONBOARDING_COMPLETED_STEP } from "../config/onboarding-config";

interface OnboardingCompletedCheckProps {
  children: ReactNode;
}

export function OnboardingCompletedCheck({ children }: OnboardingCompletedCheckProps) {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const { user, isLoading, isServerError } = useAuth();

  useEffect(() => {
    if (isLoading || !user || isServerError) return;

    const isOnboardingCompleted = user.onboardingStep && user.onboardingStep >= ONBOARDING_COMPLETED_STEP;
    const isActiveFlow = sessionStorage.getItem(ONBOARDING_ACTIVE_KEY) === "true";
    // Don't redirect while the user is actively in the flow — the backend sets
    // onboardingStep=5 at preference save, but the UX still has steps remaining.
    if (isOnboardingCompleted && !isActiveFlow) {
      setIsNavigating(true);
      router.replace("/dashboard");
    }
  }, [isLoading, user, router, isServerError]);

  if (isServerError) {
    return <ServerUnavailable />;
  }

  if (isLoading || isNavigating) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
