import { AlertTriangle } from "lucide-react";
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
import type { ConflictItem } from "@/features/aisha-scheduler/types/schedule.types";

interface ScheduleConflictDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conflicts: ConflictItem[];
  onConfirm: () => void;
  onCancel: () => void;
  isScheduling: boolean;
}

export function ScheduleConflictDialog({
  open,
  onOpenChange,
  conflicts,
  onConfirm,
  onCancel,
  isScheduling,
}: ScheduleConflictDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <AlertDialogTitle>Scheduling Conflict</AlertDialogTitle>
          </div>
          <AlertDialogDescription asChild>
            <div className="space-y-3">
              <p>
                {conflicts.length === 1
                  ? "A post is already scheduled for this page at the same time."
                  : `${conflicts.length} posts have scheduling conflicts with existing schedules.`}
              </p>
              <ul className="space-y-1 text-sm" data-testid="conflict-list">
                {conflicts.map((c, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <span className="capitalize font-medium">{c.platform}</span>
                    <span className="text-muted-foreground">-</span>
                    <span>{c.accountName}</span>
                  </li>
                ))}
              </ul>
              <p>Do you want to schedule anyway?</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel} disabled={isScheduling} data-testid="conflict-cancel-btn">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isScheduling}
            className="bg-amber-600 text-white hover:bg-amber-700"
            data-testid="conflict-force-btn"
          >
            {isScheduling ? "Scheduling..." : "Schedule Anyway"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
