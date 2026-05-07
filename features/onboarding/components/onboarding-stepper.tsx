"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Step {
  id: number;
  title: string;
  subtitle: string;
  icon?: React.ReactNode;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  className?: string;
}

export function Stepper({ steps, currentStep, className }: StepperProps) {
  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const isUpcoming = currentStep < step.id;

          return (
            <React.Fragment key={step.id}>
              {/* Step Item */}
              <div className="flex flex-col items-center gap-2 flex-1">
                {/* Circle with icon/number */}
                <div
                  className={cn(
                    "w-10 h-10  rounded-full flex items-center justify-center transition-all duration-300",
                    {
                      "bg-info dark:bg-info text-white": isCompleted,
                      "text-primary-foreground border-2 border-info":
                        isCurrent,
                      "bg-white/40 dark:bg-white/10 text-muted-foreground": isUpcoming,
                    }
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : step.icon ? (
                    step.icon
                  ) : (
                    <span className="text-sm">{step.id}</span>
                  )}
                </div>

                {/* Step Title and Subtitle */}
                <div className="text-center">
                  <p
                    className={cn(
                      "text-sm transition-colors",
                      {
                        "text-foreground": isCompleted || isCurrent,
                        "text-muted-foreground": isUpcoming,
                      }
                    )}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {step.subtitle}
                  </p>
                </div>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 mx-2 mb-8">
                  <div
                    className={cn(
                      "h-0.5 transition-all duration-300",
                      {
                        "bg-info": currentStep > step.id,
                        "bg-muted-foreground": currentStep <= step.id,
                      }
                    )}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}