"use client";

import { ListChecks, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSetOnboardingStep } from "@/features/users/hooks/use-users";
import { getErrorMessage } from "@/utils/error";

export const ONBOARDING_STEP_LABELS: Record<number, string> = {
  1: "Account Created",
  2: "Brand Created",
  3: "Platform Connected",
  4: "Content Chosen",
  5: "Brand Preference Updated",
  6: "Onboarding Completed (Content Generated)",
};

interface SetOnboardingStepDialogProps {
  userId: number;
  userName: string;
  currentStep: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export default function SetOnboardingStepDialog({
  userId,
  userName,
  currentStep,
  open,
  onOpenChange,
  onSuccess,
}: SetOnboardingStepDialogProps) {
  const [selectedStep, setSelectedStep] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const setOnboardingStep = useSetOnboardingStep();

  useEffect(() => {
    if (open) {
      setSelectedStep(currentStep != null ? String(currentStep) : "");
      setError(null);
    }
  }, [open, currentStep]);

  const handleOpenChange = (isOpen: boolean) => {
    onOpenChange(isOpen);
    if (!isOpen) {
      setSelectedStep("");
      setError(null);
    }
  };

  const handleConfirm = () => {
    if (!selectedStep) return;
    setError(null);

    setOnboardingStep.mutate(
      { userId, targetStep: Number(selectedStep) },
      {
        onSuccess: () => {
          toast.success(`Onboarding step updated to: ${ONBOARDING_STEP_LABELS[Number(selectedStep)]}`);
          handleOpenChange(false);
          onSuccess?.();
        },
        onError: (err: Error) => {
          setError(getErrorMessage(err));
        },
      },
    );
  };

  const currentLabel = currentStep != null ? (ONBOARDING_STEP_LABELS[currentStep] ?? `Step ${currentStep}`) : "Unknown";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-2">
              <ListChecks className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <DialogTitle>Set Onboarding Step</DialogTitle>
          </div>
          <DialogDescription className="pt-2">
            Override the onboarding step for <span className="font-semibold text-foreground">{userName}</span>. Current
            step: <span className="font-semibold text-foreground">{currentLabel}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Select value={selectedStep} onValueChange={setSelectedStep}>
            <SelectTrigger data-testid="onboarding-step-select" className="w-full">
              <SelectValue placeholder="Select a step..." />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ONBOARDING_STEP_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  <span className="text-muted-foreground mr-2">{value}.</span>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={setOnboardingStep.isPending}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={!selectedStep || setOnboardingStep.isPending}>
            {setOnboardingStep.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Confirm"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
