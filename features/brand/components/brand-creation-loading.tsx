"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { OrbitLoader } from "@/components/ui/orbit-loader";

const LOADING_STEPS = [
  { id: "setup", label: "Setting up your digital space" },
  { id: "identity", label: "Crafting your brand identity" },
  { id: "assets", label: "Preparing your creative assets" },
  { id: "assembly", label: "Putting things together" },
  { id: "details", label: "Organizing the details" },
  { id: "polish", label: "Fine-tuning a few things" },
  { id: "final", label: "Applying final touches" },
  { id: "ready", label: "Getting everything ready" },
];

const STEP_DURATION = 2500;
const CHECK_DISPLAY_DURATION = 600;

export function BrandCreationLoading() {
  const timersRef = useRef<{ outer?: NodeJS.Timeout; inner?: NodeJS.Timeout }>({});
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    const timers = timersRef.current;

    timers.outer = setTimeout(() => {
      setIsCompleting(true);
      timers.inner = setTimeout(() => {
        setIsCompleting(false);
        setCurrentStepIndex((prev) => (prev + 1) % LOADING_STEPS.length);
      }, CHECK_DISPLAY_DURATION);
    }, STEP_DURATION);

    return () => {
      clearTimeout(timers.outer);
      clearTimeout(timers.inner);
    };
  }, [currentStepIndex]);

  const step = LOADING_STEPS[currentStepIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/40 dark:bg-black/40 backdrop-blur-md"
      style={{ paddingLeft: "var(--fixed-left-offset, 0px)" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        className="relative flex flex-col items-center justify-center p-8 text-center"
      >
        <OrbitLoader className="mb-8" />

        {/* Status Text with Icon */}
        <div className="h-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-2.5 justify-center"
            >
              <div className="relative w-5 h-5 shrink-0">
                <AnimatePresence mode="wait" initial={false}>
                  {isCompleting ? (
                    <motion.div
                      key="check"
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 20,
                      }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="loader"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <span className="text-lg font-medium text-foreground/80 tracking-tight">{step.label}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Premium Progress Indicator */}
        <div className="mt-8 h-1 w-48 overflow-hidden rounded-full bg-muted">
          <motion.div
            animate={{
              x: ["-100%", "100%"],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="h-full w-24 bg-linear-to-r from-transparent via-primary to-transparent"
          />
        </div>
      </motion.div>
    </div>
  );
}
