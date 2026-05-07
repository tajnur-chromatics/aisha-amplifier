"use client";

import { Check, Database, UserCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TikTokSidebarNavigationProps {
  currentStep?: number;
  onStepClick?: (step: number) => void;
  canAccessStep?: (step: number) => boolean;
  isConnected?: boolean;
  className?: string;
}

const SIDEBAR_STEPS = [
  {
    step: 1,
    name: "Connect Account",
    description: "Link your TikTok account",
    icon: UserCircle2,
  },
  {
    step: 2,
    name: "Collect Data",
    description: "Gather posts for archiving and insights",
    icon: Database,
  },
];

export default function TikTokSidebarNavigation({
  currentStep = 1,
  onStepClick,
  canAccessStep,
  isConnected = false,
  className,
}: TikTokSidebarNavigationProps) {
  // Derive step from isConnected if no explicit currentStep logic is provided
  const effectiveStep = canAccessStep ? currentStep : isConnected ? 2 : 1;
  const effectiveCanAccessStep = canAccessStep ?? ((step: number) => step <= effectiveStep);

  return (
    <div className={cn("bg-white/20 dark:bg-white/5 rounded-3xl py-6 px-5 space-y-5", className)}>
      {/* Header */}
      <div>
        <h2 className="text-xl font-medium text-foreground leading-[1.2] mb-1">Setup & Configuration</h2>
        <p className="text-sm font-normal text-muted-foreground leading-[1.4]">
          Manage your TikTok settings and preferences
        </p>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {SIDEBAR_STEPS.map((step) => {
          const isActive = effectiveStep === step.step;
          const isCompleted = effectiveStep > step.step;
          const isAccessible = effectiveCanAccessStep(step.step);
          const Icon = step.icon;

          return (
            <button
              key={step.step}
              onClick={() => isAccessible && onStepClick?.(step.step)}
              disabled={!isAccessible}
              className={cn(
                "w-full flex items-start gap-3 py-2 pr-3 pl-2 rounded-full text-left transition-all duration-200",
                "focus:outline-none cursor-pointer",
                isActive && "bg-white/55 dark:bg-white/10",
                !isActive && "hover:bg-white/30 dark:hover:bg-white/10",
                !isAccessible && "cursor-not-allowed opacity-50",
              )}
            >
              {/* Icon */}
              <div
                className={cn(
                  "shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                  isActive && "bg-primary text-white",
                  !isActive && isCompleted && "bg-primary/20 text-primary",
                  !isActive && !isCompleted && "bg-white/20 text-muted-foreground",
                )}
              >
                {isCompleted && !isActive ? (
                  <Check className="w-5 h-5" strokeWidth={2.5} />
                ) : (
                  <Icon className="w-5 h-5" strokeWidth={2} />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3
                    className={cn(
                      "text-sm font-medium leading-none capitalize",
                      isActive && "text-foreground",
                      !isActive && "text-foreground/80",
                    )}
                  >
                    {step.name}
                  </h3>
                </div>
                <p
                  className={cn(
                    "text-[0.625rem] font-normal leading-none capitalize",
                    isActive && "text-muted-foreground",
                    !isActive && "text-muted-foreground/70",
                  )}
                >
                  {step.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
