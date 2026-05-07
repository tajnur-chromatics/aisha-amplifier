"use client";

import { FileText, Palette, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarNavigationProps {
  currentStep: number;
  onStepClick: (step: number) => void;
  className?: string;
}

const SIDEBAR_STEPS = [
  {
    step: 1,
    name: "Brand Configuration",
    description: "Set up your brand identity and visual elements",
    icon: Palette,
  },
  {
    step: 2,
    name: "Pages",
    description: "Configure pages and content settings",
    icon: FileText,
  },
  {
    step: 3,
    name: "Preferences",
    description: "Customize your brand preferences",
    icon: Settings,
  },
];

export default function SidebarNavigation({ currentStep, onStepClick, className }: SidebarNavigationProps) {
  return (
    <div className={cn("bg-white/20 dark:bg-white/5 rounded-3xl py-6 px-5 space-y-5", className)}>
      {/* Header */}
      <div>
        <h2 className="text-xl font-medium text-foreground leading-[1.2] mb-1">Brand Profile</h2>
        <p className="text-sm font-normal text-muted-foreground leading-[1.4]">
          Configure your brand identity and preferences
        </p>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {SIDEBAR_STEPS.map((step) => {
          const isActive = currentStep === step.step;
          const Icon = step.icon;

          return (
            <button
              key={step.step}
              onClick={() => onStepClick(step.step)}
              className={cn(
                "w-full flex items-start gap-3 py-2 pr-3 pl-2 rounded-full text-left transition-all duration-200",
                "focus-visible:ring-2 focus-visible:ring-primary cursor-pointer",
                isActive && "bg-white/55 dark:bg-white/10",
                !isActive && "hover:bg-white/30 dark:hover:bg-white/10",
              )}
            >
              {/* Icon */}
              <div
                className={cn(
                  "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                  isActive && "bg-primary text-white",
                  !isActive && "bg-white/20 text-muted-foreground",
                )}
              >
                <Icon className="w-5 h-5" strokeWidth={2} />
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
