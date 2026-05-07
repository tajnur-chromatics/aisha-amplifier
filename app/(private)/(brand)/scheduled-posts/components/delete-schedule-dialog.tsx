"use client";

import { Loader2, TriangleAlert } from "lucide-react";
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
import { useDeleteSchedule } from "@/features/scheduling/hooks/use-scheduling";
import { getErrorMessage } from "@/utils/error";

interface DeleteScheduleDialogProps {
  scheduleId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteScheduleDialog({ scheduleId, open, onOpenChange }: DeleteScheduleDialogProps) {
  const deleteMutation = useDeleteSchedule();

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    deleteMutation.reset();
    try {
      await deleteMutation.mutateAsync(scheduleId);
      onOpenChange(false);
    } catch {
      // Error displayed inline
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) deleteMutation.reset();
        onOpenChange(isOpen);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Scheduled Post?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete this scheduled post. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {deleteMutation.isError && (
          <Alert variant="destructive" className="rounded-xl max-h-24 overflow-y-auto [overflow-wrap:anywhere]">
            <TriangleAlert className="h-4 w-4" />
            <AlertDescription>{getErrorMessage(deleteMutation.error)}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleteMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
