"use client";

import { Check } from "lucide-react";
import React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: number;
  steps: Array<{
    id: number;
    name: string;
  }>;
  onStepClick?: (step: number) => void;
  canAccessStep?: (step: number) => boolean;
}

export default function StepIndicator({
  currentStep,
  steps,
  onStepClick,
  canAccessStep = () => true,
}: StepIndicatorProps) {
  // Smart line break for step names
  const formatStepName = (name: string): React.JSX.Element => {
    const words = name.split(" ");

    if (words.length === 1) {
      return <span>{name}</span>;
    }

    if (words.length === 2) {
      return (
        <>
          {words[0]}
          <br />
          {words[1]}
        </>
      );
    }

    // For 3+ words, first word on line 1, rest on line 2
    return (
      <>
        {words[0]}
        <br />
        {words.slice(1).join(" ")}
      </>
    );
  };

  return (
    <div className="w-full mt-6">
      {/* Desktop/Tablet View - Horizontal Stepper */}
      <div className="hidden sm:block overflow-x-auto pb-2">
        <div className="flex items-start justify-center gap-1 min-w-max px-2 mt-4">
          {steps.map((step, index) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            const isClickable = canAccessStep(step.id) && onStepClick;
            const isLast = index === steps.length - 1;

            return (
              <div key={step.id} className="flex items-center">
                {/* Step Container with Fixed Width */}
                <div className="flex flex-col items-center w-20 md:w-24">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => isClickable && onStepClick(step.id)}
                        disabled={!isClickable}
                        className={cn(
                          "relative w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center font-bold text-xs md:text-sm transition-all duration-300 ease-in-out overflow-hidden",
                          "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/50",
                          isActive &&
                            "bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30 scale-110",
                          isCompleted &&
                            "bg-primary text-primary-foreground shadow-md hover:shadow-lg hover:scale-105 cursor-pointer",
                          !isActive && !isCompleted && "bg-muted text-muted-foreground hover:bg-muted/80",
                          !isClickable && "cursor-not-allowed opacity-50",
                        )}
                        aria-label={`Step ${step.id}: ${step.name}`}
                        aria-current={isActive ? "step" : undefined}
                      >
                        {isCompleted ? (
                          <Check className="w-4 h-4 md:w-5 md:h-5" strokeWidth={3} />
                        ) : (
                          <span className="font-bold">{step.id}</span>
                        )}

                        {/* Active Step Pulse Ring */}
                        {isActive && (
                          <span className="absolute inset-1.5 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 animate-ping opacity-20" />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="font-medium">
                      {step.name}
                    </TooltipContent>
                  </Tooltip>

                  {/* Step Name - Smart Line Break */}
                  <span
                    className={cn(
                      "mt-2 text-[9px] md:text-[10px] font-medium text-center transition-colors duration-300 leading-tight px-0.5 w-full",
                      isActive && "text-primary font-semibold",
                      isCompleted && "text-primary/80",
                      !isActive && !isCompleted && "text-muted-foreground",
                    )}
                  >
                    {formatStepName(step.name)}
                  </span>
                </div>

                {/* Connector Line */}
                {!isLast && (
                  <div className="flex items-center justify-center pb-6">
                    <div
                      className={cn(
                        "h-[2px] w-3 md:w-4 transition-all duration-500 ease-in-out relative",
                        isCompleted ? "bg-gradient-to-r from-primary to-primary" : "bg-muted",
                      )}
                    >
                      {/* Animated gradient overlay for active connector */}
                      {currentStep === step.id + 1 && (
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary to-transparent animate-pulse" />
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile View - Compact Stepper */}
      <div className="sm:hidden">
        {/* Compact Step Circles */}
        <div className="flex items-center justify-center gap-1.5 px-4 overflow-x-auto pb-2">
          {steps.map((step, index) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            const isClickable = canAccessStep(step.id) && onStepClick;
            const isLast = index === steps.length - 1;

            return (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => isClickable && onStepClick(step.id)}
                  disabled={!isClickable}
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300",
                    isActive && "bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-md scale-110",
                    isCompleted && "bg-primary text-primary-foreground cursor-pointer",
                    !isActive && !isCompleted && "bg-muted text-muted-foreground",
                    !isClickable && "cursor-not-allowed opacity-50",
                  )}
                  aria-label={`Step ${step.id}: ${step.name}`}
                >
                  {isCompleted ? <Check className="w-4 h-4" strokeWidth={3} /> : <span>{step.id}</span>}
                </button>

                {/* Connector Dot */}
                {!isLast && (
                  <div className={cn("w-1.5 h-1.5 rounded-full mx-0.5", isCompleted ? "bg-primary" : "bg-muted")} />
                )}
              </div>
            );
          })}
        </div>

        {/* Current Step Name Display */}
        <div className="mt-3 px-4">
          <div className="text-center">
            <p className="text-xs text-muted-foreground font-medium">
              Step {currentStep} of {steps.length}
            </p>
            <p className="text-sm font-semibold mt-1 text-foreground">
              {steps.find((s) => s.id === currentStep)?.name}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
