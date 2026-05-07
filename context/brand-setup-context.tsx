"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/auth/auth-context";
import { getBrandById } from "@/features/brand/services/brand.service";
import {
  BrandSetupFlowType,
  BrandSetupStep,
  getStepFromPathForFlow,
  getStepsForFlow,
} from "@/features/brand-setup/config/brand-setup-steps";

// Storage key constants shared across flows
export const JUST_COMPLETED_KEY = "onboarding_just_completed";
export const NEW_BRAND_ID_KEY = "onboarding_new_brand_id";
export const MULTIPLE_BRANDS_KEY = "onboarding_wants_multiple_brands";
// Set while the user is actively in the onboarding flow; cleared on exit.
// OnboardingCompletedCheck reads this to avoid redirecting mid-flow even after
// the backend sets onboardingStep=5 at preference save (before the UX ends).
export const ONBOARDING_ACTIVE_KEY = "onboarding_active";
// Onboarding-specific storage keys (used by onboarding-check for cleanup)
export const ONBOARDING_STORAGE_KEY = "onboarding_completed_steps";
export const ONBOARDING_BRAND_ID_KEY = "onboarding_brand_id";
export const ONBOARDING_CURRENT_PATH_KEY = "onboarding_current_path";

/** Clears all localStorage keys for the new-brand flow. Safe to call outside BrandSetupProvider. */
export function clearNewBrandStorage() {
  if (typeof window === "undefined") return;
  const keys = getStorageKeys("new-brand");
  localStorage.removeItem(keys.COMPLETED_STEPS);
  localStorage.removeItem(keys.BRAND_ID);
  localStorage.removeItem(keys.CURRENT_PATH);
}

interface BrandSetupContextType {
  completedSteps: number[];
  currentStep: number;
  brandId: number | null;
  isHydrated: boolean;
  flowType: BrandSetupFlowType;
  steps: BrandSetupStep[];
  wantsMultipleBrands: boolean;
  completeStep: (step: number) => void;
  setBrandId: (id: number) => void;
  setWantsMultipleBrands: (value: boolean) => void;
  canAccessStep: (step: number) => boolean;
  resetFlow: () => void;
}

const BrandSetupContext = createContext<BrandSetupContextType | null>(null);

function getStorageKeys(flowType: BrandSetupFlowType) {
  const prefix = flowType === "onboarding" ? "onboarding" : "new_brand";
  return {
    COMPLETED_STEPS: `${prefix}_completed_steps`,
    BRAND_ID: `${prefix}_brand_id`,
    CURRENT_PATH: `${prefix}_current_path`,
  };
}

interface BrandSetupProviderProps {
  flowType: BrandSetupFlowType;
  children: ReactNode;
}

export function BrandSetupProvider({ flowType, children }: BrandSetupProviderProps) {
  const { user } = useAuth();
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [brandId, setBrandIdState] = useState<number | null>(null);
  const [wantsMultipleBrands, setWantsMultipleBrandsState] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const steps = getStepsForFlow(flowType);
  const currentStep = getStepFromPathForFlow(pathname, steps);
  const storageKeys = getStorageKeys(flowType);

  // Keep a ref to brandId so the hydration effect can read the latest value
  // without re-triggering when it changes (which would overwrite local completedSteps).
  const brandIdRef = useRef(brandId);
  brandIdRef.current = brandId;

  // Hydrate from localStorage and validate stored brand still exists
  useEffect(() => {
    const hydrate = async () => {
      if (flowType === "onboarding") {
        // Mark the flow as active so OnboardingCompletedCheck doesn't redirect
        // while the user is still in the flow (backend sets step=5 before UX ends)
        sessionStorage.setItem(ONBOARDING_ACTIVE_KEY, "true");

        const onboardingStep = user?.onboardingStep ?? 1;
        const cSteps: number[] = [];

        // Determine accessible steps based on server onboardingStep
        if (onboardingStep >= 2) cSteps.push(1, 2);
        if (onboardingStep >= 3) cSteps.push(3, 4, 5);
        if (onboardingStep >= 4) cSteps.push(6);
        if (onboardingStep >= 5) cSteps.push(7);
        setCompletedSteps(cSteps);

        // Use brandId from currentUser response (set by backend when brand is created)
        if (user?.brandId && !brandIdRef.current) {
          setBrandIdState(user.brandId);
        }

        const storedMultipleBrands = localStorage.getItem(MULTIPLE_BRANDS_KEY);
        if (storedMultipleBrands) {
          setWantsMultipleBrandsState(storedMultipleBrands === "true");
        }

        setIsHydrated(true);
      } else {
        const stored = localStorage.getItem(storageKeys.COMPLETED_STEPS);
        if (stored) {
          setCompletedSteps(JSON.parse(stored));
        }

        const storedBrandId = localStorage.getItem(storageKeys.BRAND_ID);
        if (storedBrandId) {
          try {
            await queryClient.fetchQuery({
              queryKey: ["brand", Number(storedBrandId)],
              queryFn: () => getBrandById(Number(storedBrandId)),
              staleTime: 5 * 60 * 1000,
            });
            setBrandIdState(Number(storedBrandId));
          } catch {
            // Brand no longer exists - clear stale data
            localStorage.removeItem(storageKeys.COMPLETED_STEPS);
            localStorage.removeItem(storageKeys.BRAND_ID);
            localStorage.removeItem(storageKeys.CURRENT_PATH);
            setCompletedSteps([]);
            setBrandIdState(null);
          }
        }

        // Hydrate wantsMultipleBrands (onboarding-specific, but harmless for new-brand)
        const storedMultipleBrands = localStorage.getItem(MULTIPLE_BRANDS_KEY);
        if (storedMultipleBrands) {
          setWantsMultipleBrandsState(storedMultipleBrands === "true");
        }

        setIsHydrated(true);
      }
    };

    if (user || flowType === "new-brand") {
      hydrate();
    }
  }, [flowType, storageKeys.COMPLETED_STEPS, storageKeys.BRAND_ID, storageKeys.CURRENT_PATH, queryClient, user]);

  // Save current path to localStorage
  useEffect(() => {
    if (isHydrated && flowType === "new-brand") {
      if (pathname.startsWith("/new-brand")) {
        localStorage.setItem(storageKeys.CURRENT_PATH, pathname);
      }
    }
  }, [pathname, isHydrated, flowType, storageKeys.CURRENT_PATH]);

  const canAccessStep = useCallback(
    (step: number): boolean => {
      if (step === 1) return true;
      return completedSteps.includes(step - 1);
    },
    [completedSteps],
  );

  // Enforce step access (only after hydration)
  useEffect(() => {
    if (!isHydrated) return;

    if (currentStep > 1 && !canAccessStep(currentStep)) {
      const lastAccessible = Math.max(...completedSteps, 0) + 1;
      const redirectStep = steps.find((s) => s.step === lastAccessible);
      const redirectPath = redirectStep?.path ?? steps[0].path;
      router.replace(redirectPath);
    }
  }, [currentStep, completedSteps, isHydrated, router, canAccessStep, steps]);

  const completeStep = (step: number) => {
    if (!completedSteps.includes(step)) {
      const updated = [...completedSteps, step];
      setCompletedSteps(updated);
      if (flowType === "new-brand") {
        localStorage.setItem(storageKeys.COMPLETED_STEPS, JSON.stringify(updated));
      }
    }
  };

  const setBrandId = (id: number) => {
    setBrandIdState(id);
    if (flowType === "new-brand") {
      localStorage.setItem(storageKeys.BRAND_ID, String(id));
    }
  };

  const setWantsMultipleBrands = (value: boolean) => {
    setWantsMultipleBrandsState(value);
    localStorage.setItem(MULTIPLE_BRANDS_KEY, String(value));
  };

  const resetFlow = () => {
    setCompletedSteps([]);
    setBrandIdState(null);
    setWantsMultipleBrandsState(false);
    if (flowType === "new-brand") {
      localStorage.removeItem(storageKeys.COMPLETED_STEPS);
      localStorage.removeItem(storageKeys.BRAND_ID);
      localStorage.removeItem(storageKeys.CURRENT_PATH);
    }
    localStorage.removeItem(MULTIPLE_BRANDS_KEY);
  };

  return (
    <BrandSetupContext.Provider
      value={{
        completedSteps,
        currentStep,
        brandId,
        isHydrated,
        flowType,
        steps,
        wantsMultipleBrands,
        completeStep,
        setBrandId,
        setWantsMultipleBrands,
        canAccessStep,
        resetFlow,
      }}
    >
      {children}
    </BrandSetupContext.Provider>
  );
}

export function useBrandSetup() {
  const context = useContext(BrandSetupContext);
  if (!context) throw new Error("useBrandSetup must be used within BrandSetupProvider");
  return context;
}

/** Safe variant that returns null instead of throwing when used outside BrandSetupProvider */
export function useSafeBrandSetup() {
  return useContext(BrandSetupContext);
}
