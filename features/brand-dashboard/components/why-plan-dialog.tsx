import { useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import type { GoalBreakdown } from "../types";
import {
  GoalsAndKpisSection,
  KeyPlatformsSection,
  RiskFactorsSection,
  StrategicDirectionSection,
  TimelineSection,
} from "./why-plan-sections";

interface WhyPlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goalBreakdown: string | undefined;
}

export function WhyPlanDialog({
  open,
  onOpenChange,
  goalBreakdown,
}: WhyPlanDialogProps) {
  const parsedBreakdown = useMemo<GoalBreakdown | null>(() => {
    if (!goalBreakdown) return null;
    try {
      const parsed = JSON.parse(goalBreakdown);
      if (typeof parsed?.StrategicTheme === "string") {
        return parsed as GoalBreakdown;
      }
      return null;
    } catch {
      return null;
    }
  }, [goalBreakdown]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Why This Plan?</DialogTitle>
          <DialogDescription>
            Here&apos;s the strategic breakdown behind today&apos;s plan.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto pr-2">
          {parsedBreakdown ? (
            <div className="space-y-3 pb-2">
              <StrategicDirectionSection
                theme={parsedBreakdown.StrategicTheme}
                audience={parsedBreakdown.TargetAudience}
              />
              <Separator />
              <KeyPlatformsSection
                platforms={parsedBreakdown.KeyPlatforms}
              />
              <Separator />
              <GoalsAndKpisSection goals={parsedBreakdown.GoalsAndKPIs} />
              <Separator />
              <TimelineSection
                milestones={parsedBreakdown.TimelineAndMilestones}
              />
              <Separator />
              <RiskFactorsSection risks={parsedBreakdown.RiskFactors} />
            </div>
          ) : (
            <p
              className="whitespace-pre-line text-sm text-muted-foreground"
              data-testid="why-plan-fallback"
            >
              {goalBreakdown}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
