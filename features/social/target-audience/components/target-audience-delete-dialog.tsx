"use client";

import { TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface TargetAudienceDeleteDialogProps {
  isOpen: boolean;
  audienceSummary?: string;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
  errorMessage?: string | null;
}

export default function TargetAudienceDeleteDialog({
  isOpen,
  audienceSummary,
  onClose,
  onConfirm,
  isDeleting = false,
  errorMessage,
}: TargetAudienceDeleteDialogProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Target Audience</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this target audience?
            {audienceSummary && (
              <span className="block mt-2 p-2 bg-muted rounded text-sm italic">
                "{audienceSummary.substring(0, 100)}
                {audienceSummary.length > 100 ? "..." : ""}"
              </span>
            )}
            <span className="block mt-2 font-medium text-destructive">This action cannot be undone.</span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        {errorMessage && (
          <Alert variant="destructive" className="rounded-xl max-h-24 overflow-y-auto [overflow-wrap:anywhere]">
            <TriangleAlert className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            disabled={isDeleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
