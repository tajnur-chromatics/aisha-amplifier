"use client";

import { AnimatePresence, motion } from "motion/react";
import { ReactNode } from "react";
import { OrbitLoader } from "@/components/ui/orbit-loader";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";

const DURATION = 0.3;

interface BrandSetupStepTransitionProps {
  pathname: string;
  children: ReactNode;
}

export function BrandSetupStepTransition({ pathname, children }: BrandSetupStepTransitionProps) {
  const { isExiting, isNavigating, performNavigation } = useBrandSetupTransition();

  return (
    <>
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: isExiting ? 0 : 1 }}
        transition={{ duration: DURATION, ease: "easeInOut" }}
        onAnimationComplete={() => {
          if (isExiting) {
            performNavigation();
          }
        }}
        className="w-full"
      >
        {children}
      </motion.div>

      <AnimatePresence>
        {isNavigating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
          >
            <OrbitLoader />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
