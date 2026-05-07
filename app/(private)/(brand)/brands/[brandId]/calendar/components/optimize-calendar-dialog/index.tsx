"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useBrands } from "../../hooks/use-brands";
import { toast } from "sonner";
import { SelectionStep } from "./selection-step";
import { ProcessingStep } from "./processing-step";
import { SummaryStep } from "./summary-step";
import { ReviewStep } from "./review-step";
import { PROCESSING_STEPS, MOCK_REVIEW_CHANGES } from "./types";
import type { DateRangeOption, DialogStep } from "./types";

interface OptimizeCalendarDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OptimizeCalendarDialog({
  open,
  onOpenChange,
}: OptimizeCalendarDialogProps) {
  const { data: brands } = useBrands();

  // Step state
  const [step, setStep] = useState<DialogStep>("selection");

  // Selection state
  const [dateRange, setDateRange] = useState<DateRangeOption>("this-week");
  const [selectedBrands, setSelectedBrands] = useState<Set<number>>(new Set());
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<string>>(
    new Set()
  );

  // Processing state
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState(0);

  // Review state
  const [selectedChanges, setSelectedChanges] = useState<Set<number>>(
    new Set()
  );

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setStep("selection");
      setCompletedSteps(new Set());
      setProgress(0);
      setSelectedChanges(new Set());
    }
  }, [open]);

  // Simulate processing steps
  useEffect(() => {
    if (step === "processing") {
      let currentStepIndex = 0;

      const interval = setInterval(() => {
        if (currentStepIndex < PROCESSING_STEPS.length) {
          const stepId = PROCESSING_STEPS[currentStepIndex].id;
          setCompletedSteps((prev) => new Set([...prev, stepId]));
          setProgress(((currentStepIndex + 1) / PROCESSING_STEPS.length) * 100);
          currentStepIndex++;
        } else {
          clearInterval(interval);
          // MOCK: After processing completes, transition to summary
          setTimeout(() => {
            setStep("summary");
          }, 500);
        }
      }, 1500); // Each step takes 1.5 seconds

      return () => clearInterval(interval);
    }
  }, [step]);

  // Selection handlers
  const handleDateRangeChange = (option: DateRangeOption) => {
    setDateRange(option);
  };

  const handleBrandToggle = (brandId: number) => {
    const newSelection = new Set(selectedBrands);
    if (newSelection.has(brandId)) {
      newSelection.delete(brandId);
    } else {
      newSelection.add(brandId);
    }
    setSelectedBrands(newSelection);
  };

  const handleAllBrandsToggle = () => {
    if (brands && selectedBrands.size === brands.length) {
      setSelectedBrands(new Set());
    } else {
      setSelectedBrands(new Set(brands?.map((b) => b.brandId) || []));
    }
  };

  const handlePlatformToggle = (platform: string) => {
    const newSelection = new Set(selectedPlatforms);
    if (newSelection.has(platform)) {
      newSelection.delete(platform);
    } else {
      newSelection.add(platform);
    }
    setSelectedPlatforms(newSelection);
  };

  // Navigation handlers
  const handleCancel = () => {
    onOpenChange(false);
  };

  const handleAnalyze = () => {
    setStep("processing");
  };

  const handleReviewChanges = () => {
    setStep("review");
  };

  const handleBackToSummary = () => {
    setStep("summary");
  };

  // Review handlers
  const handleToggleChange = (changeId: number) => {
    const newSelection = new Set(selectedChanges);
    if (newSelection.has(changeId)) {
      newSelection.delete(changeId);
    } else {
      newSelection.add(changeId);
    }
    setSelectedChanges(newSelection);
  };

  const handleToggleAll = () => {
    if (selectedChanges.size === MOCK_REVIEW_CHANGES.length) {
      // All selected, deselect all
      setSelectedChanges(new Set());
    } else {
      // Select all
      setSelectedChanges(new Set(MOCK_REVIEW_CHANGES.map((c) => c.id)));
    }
  };

  const handleApplyOptimization = () => {
    // MOCK: Placeholder for applying optimization
    toast.success("AI optimization applied successfully!");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "p-0 gap-0 bg-white dark:bg-card",
          step === "selection"
            ? "sm:max-w-[537px]"
            : step === "processing"
              ? "sm:max-w-[500px]"
              : step === "review"
                ? "sm:max-w-[696px]"
                : "sm:max-w-[529px]"
        )}
        hideClose={step === "processing"}
      >
        {step === "selection" && (
          <SelectionStep
            brands={brands}
            dateRange={dateRange}
            selectedBrands={selectedBrands}
            selectedPlatforms={selectedPlatforms}
            onDateRangeChange={handleDateRangeChange}
            onBrandToggle={handleBrandToggle}
            onAllBrandsToggle={handleAllBrandsToggle}
            onPlatformToggle={handlePlatformToggle}
            onCancel={handleCancel}
            onAnalyze={handleAnalyze}
          />
        )}

        {step === "processing" && (
          <ProcessingStep
            completedSteps={completedSteps}
            progress={progress}
          />
        )}

        {step === "summary" && (
          <SummaryStep
            onCancel={handleCancel}
            onReviewChanges={handleReviewChanges}
            onApplyOptimization={handleApplyOptimization}
          />
        )}

        {step === "review" && (
          <ReviewStep
            selectedChanges={selectedChanges}
            onToggleChange={handleToggleChange}
            onToggleAll={handleToggleAll}
            onBackToSummary={handleBackToSummary}
            onApplyOptimization={handleApplyOptimization}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
