"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { BrandSetupStep, getNextPathForFlow } from "@/features/brand-setup/config/brand-setup-steps";
import { useSafeBrandSetup } from "./brand-setup-context";

interface BrandSetupTransitionContextType {
  navigateWithTransition: (path: string) => void;
  isExiting: boolean;
  isNavigating: boolean;
  performNavigation: () => void;
}

const BrandSetupTransitionContext = createContext<BrandSetupTransitionContextType | null>(null);

interface BrandSetupTransitionProviderProps {
  steps: BrandSetupStep[];
  children: ReactNode;
}

export function BrandSetupTransitionProvider({ steps, children }: BrandSetupTransitionProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isExiting, setIsExiting] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [targetPath, setTargetPath] = useState<string | null>(null);
  const navigateTimerRef = useRef<NodeJS.Timeout | null>(null);

  const navigateWithTransition = useCallback(
    (path: string) => {
      if (isExiting) return;

      setTargetPath(path);
      setIsExiting(true);
    },
    [isExiting],
  );

  const performNavigation = useCallback(() => {
    if (targetPath) {
      // Clear any previous timer before starting a new one
      if (navigateTimerRef.current) {
        clearTimeout(navigateTimerRef.current);
        navigateTimerRef.current = null;
      }

      router.push(targetPath);
      // Show loader if next page takes more than 1s
      navigateTimerRef.current = setTimeout(() => {
        setIsNavigating(true);
      }, 1000);
    }
  }, [targetPath, router]);

  // Clear transition state when route has changed
  useEffect(() => {
    if (targetPath && pathname === targetPath) {
      setTargetPath(null);
      setIsExiting(false);
      setIsNavigating(false);
    }
  }, [pathname, targetPath]);

  // Always clear the navigating timer whenever transition state resets
  useEffect(() => {
    if (!isExiting && navigateTimerRef.current) {
      clearTimeout(navigateTimerRef.current);
      navigateTimerRef.current = null;
      setIsNavigating(false);
    }
  }, [isExiting]);

  // Prefetch the next step's route for instant navigation
  const brandSetup = useSafeBrandSetup();
  const brandId = brandSetup?.brandId;

  useEffect(() => {
    const nextStepPath = getNextPathForFlow(pathname ?? "", steps);
    if (nextStepPath) {
      router.prefetch(nextStepPath);
    }

    if (brandId) {
      router.prefetch(`/brands/${brandId}/overview`);
    }
  }, [pathname, steps, router, brandId]);

  return (
    <BrandSetupTransitionContext.Provider
      value={{
        navigateWithTransition,
        isExiting,
        isNavigating,
        performNavigation,
      }}
    >
      {children}
    </BrandSetupTransitionContext.Provider>
  );
}

export function useBrandSetupTransition() {
  const ctx = useContext(BrandSetupTransitionContext);
  if (!ctx) {
    throw new Error("useBrandSetupTransition must be used within BrandSetupTransitionProvider");
  }
  return ctx;
}
