"use client";

import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AiIcon from "@/assets/icons/ai-icon";
import {
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import {
  MOCK_TIMING_IMPROVEMENTS,
  MOCK_FORMAT_OPTIMIZATION,
  MOCK_RISK_WARNINGS,
} from "./types";
import type { SummaryStepProps } from "./types";

export function SummaryStep({
  onCancel,
  onReviewChanges,
  onApplyOptimization,
}: SummaryStepProps) {
  return (
    <>
      {/* Header */}
      <DialogHeader className="px-4 py-5 border-b border-border">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <div className="h-11 w-11 rounded-[10px] bg-info/5 flex items-center justify-center">
              <AiIcon className="h-6 w-6" />
            </div>
            <div className="flex flex-col gap-1">
              <DialogTitle className="text-xl font-semibold text-primary leading-tight">
                AI Optimization Summary
              </DialogTitle>
              <p className="text-[13px] font-medium text-muted-foreground leading-tight">
                Review recommended improvements before applying
              </p>
            </div>
          </div>
        </div>
      </DialogHeader>

      {/* Content */}
      <div className="flex flex-col justify-between p-4 h-[39.25rem]">
        <div className="flex flex-col gap-3.5 flex-1 overflow-auto">
          {/* Timing Improvements */}
          <div className="flex flex-col gap-2">
            <div className="bg-[rgba(244,245,246,0.6)] dark:bg-muted/50 flex flex-col gap-3 p-3.5 rounded-xl">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-[1.125rem] w-[1.0625rem] text-muted-foreground" />
                  <span className="text-sm font-semibold text-primary leading-none">
                    Timing Improvements
                  </span>
                </div>
                <div className="flex flex-col gap-[0.4375rem]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-6 w-6 text-success shrink-0" />
                    <p className="flex-1 text-[13px] font-medium text-secondary-foreground leading-tight">
                      {MOCK_TIMING_IMPROVEMENTS.postsMoved} posts moved to
                      higher engagement windows
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-6 w-6 text-success shrink-0" />
                    <p className="flex-1 text-[13px] font-medium text-secondary-foreground leading-tight">
                      {MOCK_TIMING_IMPROVEMENTS.postsShifted} posts shifted away
                      from low-activity periods
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-background dark:bg-card flex flex-col gap-2 p-3.5 rounded-xl">
                <div className="flex flex-col gap-1.5">
                  {MOCK_TIMING_IMPROVEMENTS.changes.map((change, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <p className="text-[13px] font-semibold text-secondary-foreground leading-tight w-[8.4375rem]">
                        {change.title}
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-medium text-muted-foreground leading-tight">
                          {change.oldTime}
                        </p>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                        <p className="text-xs font-semibold text-info leading-tight">
                          {change.newTime}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs font-medium text-info leading-tight">
                  +{MOCK_TIMING_IMPROVEMENTS.additionalChanges} more changes
                </p>
              </div>
            </div>
          </div>

          {/* Format Mix Optimization */}
          <div className="flex flex-col gap-2">
            <div className="bg-[rgba(244,245,246,0.6)] dark:bg-muted/50 flex flex-col gap-4 p-4 rounded-xl">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-[1.125rem] w-[1.125rem] rounded-sm bg-gradient-to-b from-info to-primary dark:from-info dark:to-sky-400 flex items-center justify-center shrink-0">
                    <ImageIcon className="h-3 w-3 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-primary leading-none">
                    Format Mix Optimization
                  </span>
                </div>
                <div className="flex flex-col gap-[0.4375rem]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-6 w-6 text-success shrink-0" />
                    <p className="flex-1 text-[13px] font-medium text-secondary-foreground leading-tight">
                      Increase Reels from{" "}
                      {MOCK_FORMAT_OPTIMIZATION.reelsChange.from} →{" "}
                      {MOCK_FORMAT_OPTIMIZATION.reelsChange.to}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-6 w-6 text-success shrink-0" />
                    <p className="flex-1 text-[13px] font-medium text-secondary-foreground leading-tight">
                      Reduce Static Images from{" "}
                      {MOCK_FORMAT_OPTIMIZATION.staticImagesChange.from} →{" "}
                      {MOCK_FORMAT_OPTIMIZATION.staticImagesChange.to}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-background dark:bg-card flex items-center gap-2 px-3.5 py-3 rounded-xl">
                <TrendingUp className="h-3.5 w-[0.875rem] text-info shrink-0" />
                <p className="text-xs font-medium text-info leading-tight">
                  {MOCK_FORMAT_OPTIMIZATION.insight}
                </p>
              </div>
            </div>
          </div>

          {/* Risk Warnings */}
          <div className="flex flex-col gap-2">
            <div className="bg-[rgba(244,245,246,0.6)] dark:bg-muted/50 flex flex-col gap-4 p-4 rounded-xl">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-[1.125rem] w-[1.125rem] text-muted-foreground" />
                  <span className="text-sm font-semibold text-primary leading-none">
                    Risk Warnings
                  </span>
                </div>
                <div className="flex flex-col gap-[0.4375rem]">
                  {MOCK_RISK_WARNINGS.map((warning, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <AlertTriangle className="h-[0.8125rem] w-[0.8125rem] text-destructive shrink-0" />
                      <p className="flex-1 text-[13px] font-medium text-secondary-foreground leading-tight">
                        {warning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={onCancel}
            className="h-11 px-5 py-2.5 rounded-xl bg-background dark:bg-accent border-border text-primary font-semibold text-sm"
          >
            Cancel
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={onReviewChanges}
              className="h-11 px-4 py-2.5 rounded-xl bg-background dark:bg-accent border-border text-primary font-semibold text-sm"
            >
              Review Changes
            </Button>
            <Button
              onClick={onApplyOptimization}
              className="h-11 px-4 py-2.5 rounded-xl gap-2 bg-gradient-to-r from-info/80 to-primary dark:from-info dark:to-sky-400 font-semibold text-sm text-white"
            >
              <AiIcon className="h-[0.90625rem] w-4" />
              Apply Optimization
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
