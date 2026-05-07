"use client";

// External imports
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

// Internal imports
import { ServerUnavailable } from "@/components/server-unavailable";
import { ROLES } from "@/constants/auth";
import { useAuth } from "@/context/auth/auth-context";
import { ONBOARDING_ACTIVE_KEY } from "@/context/brand-setup-context";
import {
  DEFAULT_ONBOARDING_ROUTE,
  ONBOARDING_COMPLETED_STEP,
  ONBOARDING_STEP_ROUTE_MAP,
} from "../config/onboarding-config";

interface OnboardingCheckProps {
  children: ReactNode;
}

export function OnboardingCheck({ children }: OnboardingCheckProps) {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const { user, isLoading, isServerError } = useAuth();

  useEffect(() => {
    if (isLoading || isServerError) return;
    if (!user) {
      setIsNavigating(false);
      return;
    }
    if (user.onboardingStep == null) return;

    // Admins bypass onboarding entirely
    if (user.role === ROLES.Admin || user.role === ROLES.SuperAdmin) return;

    // User is actively adding a second brand — skip redirect
    if (sessionStorage.getItem(ONBOARDING_ACTIVE_KEY) === "true") return;

    const isOnboardingCompleted = user.onboardingStep >= ONBOARDING_COMPLETED_STEP;

    if (isOnboardingCompleted) {
      setIsNavigating(false);
      return;
    }

    // Onboarding not completed → redirect based on onboardingStep
    const redirectPath = ONBOARDING_STEP_ROUTE_MAP[user.onboardingStep] || DEFAULT_ONBOARDING_ROUTE;

    setIsNavigating(true);
    router.replace(redirectPath);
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
