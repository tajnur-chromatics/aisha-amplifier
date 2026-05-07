"use client";

import { ArrowLeft, Layers, Loader2, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ProductSwapHeaderProps {
  onBack: () => void;
  canGenerate: boolean;
  isSubmitting: boolean;
  onGenerate: () => void;
  disabledReason?: string | null;
  panelToggle?: ReactNode;
}

export function ProductSwapHeader({
  onBack,
  canGenerate,
  isSubmitting,
  onGenerate,
  disabledReason,
  panelToggle,
}: ProductSwapHeaderProps) {
  const isDisabled = !canGenerate || isSubmitting;
  const showWhyTooltip = isDisabled && !isSubmitting && !!disabledReason;

  const button = (
    <Button
      size="sm"
      onClick={onGenerate}
      disabled={isDisabled}
      data-testid="generate-product-swap-btn"
      aria-label={isSubmitting ? "Generating" : "Generate Now"}
      className="bg-destructive hover:bg-destructive/90 text-white font-bold tracking-wide disabled:opacity-30 h-8 gap-2"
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
  );

  return (
    <header className="flex items-center h-14 px-3 sm:px-5 gap-2 sm:gap-4 border-b bg-white dark:bg-white/5 mb-3 rounded-xl flex-shrink-0">
      <Button
        variant="ghost"
        size="sm"
        onClick={onBack}
        data-testid="product-swap-back-btn"
        aria-label="Back"
        className="gap-1.5 text-muted-foreground hover:text-foreground -ml-1 h-8 px-2 sm:px-2.5"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Back</span>
      </Button>

      <div className="hidden sm:block w-px h-5 bg-border" />

      {/* Title group */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        <div className="w-7 h-7 rounded-lg bg-destructive/15 border border-destructive/25 flex items-center justify-center flex-shrink-0">
          <Layers className="h-4 w-4 text-destructive" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-bold leading-none truncate">Product Swap</h1>
          <p className="hidden sm:block text-xs text-muted-foreground mt-0.5 leading-none truncate">
            Replace any product in video with yours - same scene, your brand
          </p>
        </div>
      </div>

      <div className="flex-1" />

      {panelToggle}

      <motion.div whileHover={canGenerate ? { scale: 1.01 } : {}} whileTap={canGenerate ? { scale: 0.98 } : {}}>
        {showWhyTooltip ? (
          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-block" data-testid="generate-disabled-tooltip-trigger">
                  {button}
                </span>
              </TooltipTrigger>
              <TooltipContent side="bottom" align="end" className="max-w-xs text-xs leading-relaxed">
                {disabledReason}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          button
        )}
      </motion.div>
    </header>
  );
}
