"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import type { ToggleConfirmationDialogProps } from "../types";

const DIALOG_CONFIG = {
  post: {
    title: (isEnabled: boolean) =>
      `${isEnabled ? "Disable" : "Enable"} Automatic Post Generation?`,
    enableDescription: (pageName: string) => (
      <>
        Enable automatic post generation for{" "}
        <span className="font-semibold">{pageName}</span>? The AI will
        automatically generate and schedule posts based on your configured
        preferences.
      </>
    ),
    disableDescription: (pageName: string) => (
      <>
        Are you sure you want to disable automatic post generation for{" "}
        <span className="font-semibold">{pageName}</span>? This will stop the AI
        from automatically generating and scheduling posts. You can re-enable
        this feature anytime.
      </>
    ),
    actionText: (isEnabled: boolean) =>
      `${isEnabled ? "Disable" : "Enable"} Generation Automatically`,
    disabledColor: "bg-orange-600 text-white hover:bg-orange-700",
  },
  comment: {
    title: (isEnabled: boolean) =>
      `${isEnabled ? "Disable" : "Enable"} Automatic Comment Generation?`,
    enableDescription: (pageName: string) => (
      <>
        Enable automatic comment generation for{" "}
        <span className="font-semibold">{pageName}</span>? The AI will
        automatically create and schedule comments based on your configured
        preferences.
      </>
    ),
    disableDescription: (pageName: string) => (
      <>
        Are you sure you want to disable automatic comment generation for{" "}
        <span className="font-semibold">{pageName}</span>? This will stop the AI
        from automatically generating and scheduling comments. You can re-enable
        this feature anytime.
      </>
    ),
    actionText: (isEnabled: boolean) =>
      `${isEnabled ? "Disable" : "Enable"} Comment Generation Automatically`,
    disabledColor: "bg-red-600 text-white hover:bg-red-700",
  },
} as const;

export function ToggleConfirmationDialog({
  isOpen,
  onOpenChange,
  type,
  pageName = "",
  currentStatus = false,
  isPending,
  onConfirm,
}: ToggleConfirmationDialogProps) {
  const config = DIALOG_CONFIG[type];

  const handleOpenChange = (open: boolean) => {
    // Prevent closing while API call is in progress
    if (!open && isPending) return;
    onOpenChange(open);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{config.title(currentStatus)}</AlertDialogTitle>
          <AlertDialogDescription>
            {currentStatus
              ? config.disableDescription(pageName)
              : config.enableDescription(pageName)}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button
            onClick={onConfirm}
            disabled={isPending}
            className={
              currentStatus
                ? config.disabledColor
                : "bg-green-600 text-white hover:bg-green-700"
            }
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {currentStatus ? "Disabling..." : "Enabling..."}
              </>
            ) : (
              config.actionText(currentStatus)
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
