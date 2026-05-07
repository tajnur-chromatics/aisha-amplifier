"use client";

import { differenceInDays, format } from "date-fns";
import { Check, Clock, ListChecks } from "lucide-react";
import { useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import SetOnboardingStepDialog, { ONBOARDING_STEP_LABELS } from "./set-onboarding-step-dialog";

interface OnboardingJourneyProps {
  userId: number;
  userName: string;
  step: number | null;
  createdAt: string;
}

export const OnboardingJourney = ({ userId, userName, step, createdAt }: OnboardingJourneyProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [preselectStep, setPreselectStep] = useState<number | null>(step);

  const currentStep = step ?? 0;
  const joined = parseBackendTimestamp(createdAt);
  const ageDays = differenceInDays(new Date(), joined);
  const incomplete = currentStep < 6;
  const stale = incomplete && ageDays > 7;

  const openDialog = (targetStep: number) => {
    setPreselectStep(targetStep);
    setDialogOpen(true);
  };

  return (
    <section className="rounded-xl border bg-card p-4 sm:p-5" data-section="onboarding-journey">
      <header className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 grid place-items-center">
            <ListChecks className="h-4 w-4" />
          </div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Onboarding Journey</h3>
        </div>
        <div className="text-xs text-muted-foreground tabular-nums">{Math.min(currentStep, 6)}/6 complete</div>
      </header>

      <ol className="flex items-center gap-0 overflow-x-auto pb-2">
        {Object.entries(ONBOARDING_STEP_LABELS).map(([n, label], idx, arr) => {
          const num = Number(n);
          const done = num < currentStep || (num === currentStep && currentStep === 6);
          const current = num === currentStep && currentStep < 6;
          const isLast = idx === arr.length - 1;
          return (
            <li key={n} className="flex items-center shrink-0">
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => openDialog(num)}
                      className="flex flex-col items-center gap-1.5 focus-visible:outline-none group"
                    >
                      <div
                        className={cn(
                          "h-8 w-8 rounded-full grid place-items-center text-xs font-medium transition-all",
                          done && "bg-emerald-500 text-white",
                          current && "bg-amber-500/20 text-amber-700 dark:text-amber-300 ring-2 ring-amber-500/40",
                          !done && !current && "bg-muted text-muted-foreground",
                          "group-hover:scale-105",
                        )}
                      >
                        {done ? <Check className="h-4 w-4" /> : num}
                      </div>
                      <span
                        className={cn(
                          "text-[10px] max-w-[80px] text-center leading-tight",
                          current ? "text-foreground font-medium" : "text-muted-foreground",
                        )}
                      >
                        {label}
                      </span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="text-xs">
                    {done ? "Completed" : current ? "Current step" : "Not reached yet"} · Click to set
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              {!isLast && (
                <div
                  className={cn("h-0.5 w-6 sm:w-10 mx-1 -mt-5", num < currentStep ? "bg-emerald-500" : "bg-muted")}
                />
              )}
            </li>
          );
        })}
      </ol>

      <footer className="mt-4 pt-3 border-t flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" /> Joined {format(joined, "MMM d, yyyy")}
        </span>
        <span>
          Account age: {ageDays} day{ageDays === 1 ? "" : "s"}
        </span>
      </footer>

      {stale && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          <span className="mt-0.5">⚠</span>
          <div>
            <span className="font-medium">Onboarding incomplete after {ageDays} days.</span> User is stuck at step{" "}
            {currentStep}. Some platform features are unavailable until onboarding completes.
          </div>
        </div>
      )}

      <SetOnboardingStepDialog
        userId={userId}
        userName={userName}
        currentStep={preselectStep}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </section>
  );
};
