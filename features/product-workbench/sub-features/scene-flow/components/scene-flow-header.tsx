"use client";

import { ArrowLeft, Clapperboard, Loader2, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface SceneFlowHeaderProps {
  onBack: () => void;
  canGenerate: boolean;
  isSubmitting: boolean;
  onGenerate: () => void;
  panelToggle?: ReactNode;
}

export function SceneFlowHeader({ onBack, canGenerate, isSubmitting, onGenerate, panelToggle }: SceneFlowHeaderProps) {
  return (
    <header className="flex items-center h-14 p-3 sm:px-5 gap-2 sm:gap-4 border-b bg-white dark:bg-white/5 rounded-xl flex-shrink-0 mb-3">
      <Button
        variant="ghost"
        size="sm"
        onClick={onBack}
        data-testid="scene-flow-back-btn"
        aria-label="Back"
        className="gap-1.5 text-muted-foreground hover:text-foreground -ml-1 h-8 px-2 sm:px-2.5"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Back</span>
      </Button>

      <div className="hidden sm:block w-px h-5 bg-border" />

      {/* Title group */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        <div className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0">
          <Clapperboard className="h-4 w-4 text-primary" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-bold leading-none truncate">Scene Flow</h1>
          <p className="hidden sm:block text-xs text-muted-foreground mt-0.5 leading-none truncate">
            Stitch keyframes into a cinematic sequence - AI interpolates the motion
          </p>
        </div>
      </div>

      <div className="flex-1" />

      {panelToggle}

      {/* Generate Now button */}
      <motion.div whileHover={canGenerate ? { scale: 1.01 } : {}} whileTap={canGenerate ? { scale: 0.98 } : {}}>
        <Button
          size="sm"
          onClick={onGenerate}
          disabled={!canGenerate || isSubmitting}
          data-testid="generate-scene-flow-btn"
          aria-label={isSubmitting ? "Generating" : "Generate Now"}
          className="bg-primary hover:bg-primary/90 text-white font-bold tracking-wide disabled:opacity-30 h-8 gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span className="hidden sm:inline">Generating...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              <span className="sm:hidden">Generate</span>
              <span className="hidden sm:inline">Generate Now</span>
            </>
          )}
        </Button>
      </motion.div>
    </header>
  );
}
