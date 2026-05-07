"use client";

import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { ChevronLeft } from "lucide-react";
import { MOCK_REVIEW_CHANGES } from "./types";
import type { ReviewStepProps } from "./types";

export function ReviewStep({
  selectedChanges,
  onToggleChange,
  onToggleAll,
  onBackToSummary,
  onApplyOptimization,
}: ReviewStepProps) {
  const allSelected = selectedChanges.size === MOCK_REVIEW_CHANGES.length;
  const someSelected = selectedChanges.size > 0 && !allSelected;
  return (
    <>
      {/* Header */}
      <DialogHeader className="px-4 py-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onBackToSummary}
            className="h-11 w-11 rounded-[10px] flex items-center justify-center hover:bg-muted transition-colors cursor-pointer"
            aria-label="Back to summary"
          >
            <ChevronLeft className="h-5 w-5 text-primary" />
          </button>
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-xl font-semibold text-primary leading-tight">
              Review Changes
            </DialogTitle>
            <p className="text-[13px] font-medium text-muted-foreground leading-tight">
              Select which optimizations to apply
            </p>
          </div>
        </div>
      </DialogHeader>

      {/* Content */}
      <div className="flex flex-col justify-between p-4 h-[25.9375rem]">
        <div className="flex-1 overflow-auto">
          {/* Table */}
          <div className="flex flex-col rounded-xl overflow-hidden border border-border">
            {/* Header Row */}
            <div
              onClick={onToggleAll}
              className="bg-muted/50 dark:bg-muted border-b border-border flex items-center gap-3.5 px-3 py-3.5 cursor-pointer hover:bg-muted/70 transition-colors"
            >
              <Checkbox
                checked={allSelected}
                className="h-3.5 w-3.5 rounded-[3px] pointer-events-none"
                data-state={
                  someSelected
                    ? "indeterminate"
                    : allSelected
                      ? "checked"
                      : "unchecked"
                }
              />
              <div className="flex flex-1 items-center min-w-0">
                <div className="w-[10.625rem] shrink-0">
                  <p className="text-[13px] font-semibold text-primary leading-tight">
                    Post
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-primary leading-tight">
                    Current Time
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-primary leading-tight">
                    Suggested Time
                  </p>
                </div>
                <div className="w-[10.625rem] shrink-0">
                  <p className="text-[13px] font-semibold text-primary leading-tight">
                    Reason
                  </p>
                </div>
              </div>
            </div>

            {/* Data Rows */}
            {MOCK_REVIEW_CHANGES.map((change, idx) => (
              <div
                key={change.id}
                onClick={() => onToggleChange(change.id)}
                className={cn(
                  "flex items-center gap-3.5 px-3.5 py-4 min-h-[3.875rem] cursor-pointer hover:bg-muted/30 transition-colors",
                  idx < MOCK_REVIEW_CHANGES.length - 1 &&
                    "border-b border-border"
                )}
              >
                <Checkbox
                  checked={selectedChanges.has(change.id)}
                  onCheckedChange={() => onToggleChange(change.id)}
                  className="h-3.5 w-3.5 rounded-[3px] pointer-events-none"
                />
                <div className="flex flex-1 items-center min-w-0">
                  <div className="w-[10.625rem] shrink-0">
                    <p className="text-xs font-medium text-secondary-foreground leading-[1.25] pr-2">
                      {change.title}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-secondary-foreground leading-tight">
                      {change.currentTime}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-info leading-tight">
                      → {change.suggestedTime}
                    </p>
                  </div>
                  <div className="w-[10.625rem] shrink-0">
                    <p className="text-xs font-medium text-muted-foreground leading-[1.4]">
                      {change.reason}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs font-medium text-muted-foreground leading-tight">
            {selectedChanges.size} of {MOCK_REVIEW_CHANGES.length} changes
            selected
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={onBackToSummary}
              className="h-11 px-4 py-2.5 rounded-xl bg-background dark:bg-accent border-border text-primary font-semibold text-sm cursor-pointer"
            >
              Back to Summary
            </Button>
            <Button
              variant="outline"
              onClick={onApplyOptimization}
              disabled={selectedChanges.size === 0}
              className="h-11 px-4 py-2.5 rounded-xl bg-background dark:bg-accent border-border text-muted-foreground font-semibold text-sm disabled:opacity-40 cursor-pointer"
            >
              Apply Changes
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
