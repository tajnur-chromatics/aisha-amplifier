import { Button } from "@/components/ui/button";
import { Check, X, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScheduleResult } from "@/features/aisha-scheduler/types/schedule.types";

interface ScheduleResultsViewProps {
  results: ScheduleResult[];
  onClose: () => void;
}

export function ScheduleResultsView({
  results,
  onClose,
}: ScheduleResultsViewProps) {
  const successCount = results.filter((r) => r.success).length;
  const allSucceeded = successCount === results.length;
  const allFailed = successCount === 0;

  return (
    <div className="space-y-4 py-4">
      <div className="text-center space-y-2">
        <div
          className={cn(
            "mx-auto w-12 h-12 rounded-full flex items-center justify-center",
            allSucceeded
              ? "bg-green-100 dark:bg-green-900/30"
              : allFailed
                ? "bg-red-100 dark:bg-red-900/30"
                : "bg-amber-100 dark:bg-amber-900/30",
          )}
        >
          {allSucceeded ? (
            <Check className="w-6 h-6 text-green-600 dark:text-green-400" />
          ) : allFailed ? (
            <X className="w-6 h-6 text-red-600 dark:text-red-400" />
          ) : (
            <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
          )}
        </div>
        <h3 className="text-lg font-semibold">
          {allSucceeded
            ? "Successfully scheduled!"
            : allFailed
              ? "Scheduling failed"
              : "Partially scheduled"}
        </h3>
      </div>

      <div className="space-y-2">
        {results.map((result, index) => (
          <div
            key={index}
            className={cn(
              "flex items-start gap-3 p-3 rounded-lg border",
              result.success
                ? "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900"
                : "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900",
            )}
          >
            {result.success ? (
              <Check className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
            ) : (
              <X className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm capitalize">
                {result.platform}
              </p>
              <p className="text-xs text-muted-foreground">
                {result.accountName}
              </p>
              {result.error && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {result.error}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <Button onClick={onClose} className="w-full">
        Close
      </Button>
    </div>
  );
}
