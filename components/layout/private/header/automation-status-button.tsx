"use client";

import { Loader2 } from "lucide-react";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import { Tooltip, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AutomationTooltip } from "@/features/dashboard/components/automation-tooltip";
import { useAutomationStatus } from "@/features/dashboard/hooks/use-automation-status";
import { useToggleAutomation } from "@/features/dashboard/hooks/use-toggle-automation";
import type { AutomationLevel } from "@/features/dashboard/types";
import { getAutomationLevel } from "@/features/dashboard/utils/get-automation-level";
import { cn } from "@/lib/utils";

interface AutomationStatusButtonProps {
  className?: string;
}

const LEVEL_BORDER: Record<AutomationLevel, string> = {
  all: "automation-border-active",
  partial: "automation-border-partial",
  none: "automation-border-none",
};

const LEVEL_BG: Record<AutomationLevel, string> = {
  all: "bg-white dark:bg-neutral-900",
  partial: "bg-white dark:bg-neutral-900",
  none: "bg-gray-50 dark:bg-neutral-900",
};

const LEVEL_ICON_BG: Record<AutomationLevel, string> = {
  all: "text-purple-700 dark:text-purple-600",
  partial: "text-purple-700 dark:text-purple-600",
  none: "text-gray-400 dark:text-neutral-500",
};

const LEVEL_TEXT_COLOR: Record<AutomationLevel, string> = {
  all: "text-slate-700",
  partial: "text-amber-700 dark:text-amber-400",
  none: "text-gray-400 dark:text-neutral-500",
};

export function AutomationStatusButton({ className }: AutomationStatusButtonProps) {
  const { data: automationStatus, isLoading: isStatusLoading } = useAutomationStatus();
  const { toggleMutation, isTogglingFor } = useToggleAutomation();

  const automationLevel = getAutomationLevel(automationStatus);
  const isToggling = isTogglingFor({ brandId: null, userPageTokenId: null });
  const isBusy = isToggling || isStatusLoading;
  const noneOn = automationLevel === "none";

  const handleToggle = () => {
    const enable = noneOn;
    toggleMutation.mutate({
      brandId: null,
      userPageTokenId: null,
      enableAutoGeneration: enable,
      enableAutoPublish: enable,
      enableAutoReply: enable,
    });
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn("relative p-[1.5px] rounded-full", LEVEL_BORDER[automationLevel], className)}>
            <button
              type="button"
              onClick={handleToggle}
              disabled={isBusy}
              className={cn(
                "relative flex items-center justify-center gap-1 px-3 py-1.5 rounded-full cursor-pointer w-full",
                "text-sm font-medium transition-all duration-200 whitespace-nowrap",
                LEVEL_BG[automationLevel],
                "disabled:cursor-not-allowed",
              )}
              data-testid="app-automation-button"
            >
              <div
                className={cn("flex items-center justify-center w-7 h-7 rounded-full", LEVEL_ICON_BG[automationLevel])}
              >
                {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <NewAiIcon className="w-4 h-4" />}
              </div>
              <span
                className={cn(LEVEL_TEXT_COLOR[automationLevel], automationLevel === "all" && "automation-text-active")}
              >
                {isToggling
                  ? noneOn
                    ? "Resuming..."
                    : "Pausing..."
                  : noneOn
                    ? "Automation Inactive"
                    : "Automation Active"}
              </span>
            </button>
          </div>
        </TooltipTrigger>
        <AutomationTooltip
          title="App-wide automation"
          level={automationLevel}
          pageStatuses={automationStatus?.brandStatuses?.map((b) => {
            const allOn =
              b.pagesWithAutoGenerationEnabled === b.pages.length &&
              b.pagesWithAutoPublishEnabled === b.pages.length &&
              b.pagesWithAutoReplyEnabled === b.pages.length &&
              b.pages.length > 0;
            const noneOn =
              b.pagesWithAutoGenerationEnabled === 0 &&
              b.pagesWithAutoPublishEnabled === 0 &&
              b.pagesWithAutoReplyEnabled === 0;
            return {
              name: b.brandName,
              level: allOn ? ("all" as const) : noneOn ? ("none" as const) : ("partial" as const),
            };
          })}
          clarification={
            noneOn
              ? "No automation is running across any brand or page."
              : automationLevel === "all"
                ? "All automation features are running."
                : undefined
          }
        />
      </Tooltip>
    </TooltipProvider>
  );
}
