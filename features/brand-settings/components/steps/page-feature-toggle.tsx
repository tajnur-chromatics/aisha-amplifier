import { Loader2, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip";
import { FeatureAutomationTooltip } from "@/features/dashboard/components/automation-tooltip";
import { cn } from "@/lib/utils";

interface PageFeatureToggleProps {
  label: string;
  isEnabled: boolean;
  isLoading: boolean;
  onToggle: () => void;
  tooltipDescription: string;
  actionHint: string;
  testId: string;
}

export function PageFeatureToggle({
  label,
  isEnabled,
  isLoading,
  onToggle,
  tooltipDescription,
  actionHint,
  testId,
}: PageFeatureToggleProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={isLoading}
          onClick={onToggle}
          className={cn(
            "h-7 px-2 rounded-full text-xs font-medium",
            isEnabled
              ? "text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-800 dark:hover:bg-emerald-900/20"
              : "text-muted-foreground border-border hover:bg-muted",
          )}
          data-testid={testId}
        >
          <span className="w-3 h-3 shrink-0 flex items-center justify-center mr-1">
            {isLoading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : isEnabled ? (
              <Pause className="h-3 w-3" />
            ) : (
              <Play className="h-3 w-3" />
            )}
          </span>
          <span className="relative">
            <span className="invisible">Resume {label}</span>
            <span className="absolute inset-0">
              {isLoading
                ? isEnabled
                  ? "Pausing..."
                  : "Resuming..."
                : isEnabled
                  ? `Pause ${label}`
                  : `Resume ${label}`}
            </span>
          </span>
        </Button>
      </TooltipTrigger>
      <FeatureAutomationTooltip
        title={label}
        description={tooltipDescription}
        isEnabled={isEnabled}
        actionHint={actionHint}
      />
    </Tooltip>
  );
}
