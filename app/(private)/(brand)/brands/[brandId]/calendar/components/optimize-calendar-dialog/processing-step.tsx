"use client";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import AiIcon from "@/assets/icons/ai-icon";
import { Check } from "lucide-react";
import { PROCESSING_STEPS } from "./types";
import type { ProcessingStepProps } from "./types";

export function ProcessingStep({
  completedSteps,
  progress,
}: ProcessingStepProps) {
  return (
    <div className="flex flex-col items-center justify-center p-10 space-y-10">
      {/* Animated AI Icon */}
      <div className="relative h-[7.5rem] w-[7.5rem] shrink-0">
        {/* Outer circle */}
        <div className="absolute inset-0 rounded-full bg-info/5 animate-pulse" />
        {/* Middle circle */}
        <div
          className="absolute inset-[0.6875rem] rounded-full bg-info/10 animate-pulse"
          style={{ animationDelay: "150ms" }}
        />
        {/* Inner circle with icon */}
        <div
          className="absolute inset-[1.3125rem] rounded-full bg-info/10 flex items-center justify-center animate-pulse"
          style={{ animationDelay: "300ms" }}
        >
          <AiIcon className="h-[1.9375rem] w-[1.9375rem]" />
        </div>
      </div>

      {/* Text and Steps */}
      <div className="flex flex-col items-center space-y-8 w-full max-w-[24.6875rem]">
        {/* Title and Subtitle */}
        <div className="flex flex-col items-center space-y-2 w-full">
          <h2 className="text-[1.75rem] font-bold leading-tight bg-gradient-to-r from-primary from-[25.585%] to-[74.415%] to-info bg-clip-text text-transparent">
            Analyzing your schedule
          </h2>
          <p className="text-sm font-medium text-muted-foreground text-center">
            AI is optimizing your content calendar
          </p>
        </div>

        {/* Processing Steps */}
        <div className="flex flex-col gap-4 w-full">
          {PROCESSING_STEPS.map((step) => {
            const isCompleted = completedSteps.has(step.id);

            return (
              <div key={step.id} className="flex items-center gap-3">
                {/* Check Circle */}
                <div
                  className={cn(
                    "h-6 w-6 rounded-full shrink-0 flex items-center justify-center transition-all",
                    isCompleted
                      ? "bg-info/80 border-[1.5px] border-info"
                      : "border border-muted-foreground"
                  )}
                >
                  {isCompleted && (
                    <Check
                      className="h-[0.875rem] w-[0.875rem] text-white"
                      strokeWidth={2}
                    />
                  )}
                </div>
                {/* Label */}
                <p
                  className={cn(
                    "text-sm font-medium leading-relaxed",
                    isCompleted ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </p>
              </div>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="flex flex-col items-center gap-3.5 w-full">
          <Progress value={progress} className="h-[0.375rem] bg-muted" />
          <p className="text-sm font-medium text-secondary-foreground leading-tight">
            {Math.round(progress)}% Completed
          </p>
        </div>
      </div>
    </div>
  );
}
