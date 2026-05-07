import posthog from "posthog-js";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { deleteAishaAIContent } from "@/features/aisha-scheduler/services/aisha-scheduler.service";
import type { ConflictItem, ScheduleItem, ScheduleResult } from "@/features/aisha-scheduler/types/schedule.types";
import { formatDateForBackend } from "@/utils/date";
import { getErrorMessage, isAxiosError } from "@/utils/error";
import { useCreateAishaScheduler } from "./use-create-aisha-scheduler";

interface UseScheduleSubmissionParams {
  bentoAIContentId?: number;
  onSaveContent?: () => Promise<number>;
  onScheduleSuccess?: () => void;
  onOpenChange: (open: boolean) => void;
}

/**
 * Checks if an error is a scheduling conflict (HTTP 409).
 */
function getResponseMessage(data: unknown): string {
  if (typeof data === "string") return data;
  if (typeof data === "object" && data !== null && "message" in data) {
    return String((data as { message: unknown }).message);
  }
  return "";
}

function isConflictError(error: unknown): boolean {
  if (!isAxiosError(error) || error.response?.status !== 400) return false;
  const msg = getResponseMessage(error.response?.data).toLowerCase();
  return msg.includes("already scheduled");
}

export function useScheduleSubmission({
  bentoAIContentId: bentoAIContentIdProp,
  onSaveContent,
  onScheduleSuccess,
  onOpenChange,
}: UseScheduleSubmissionParams) {
  const createScheduler = useCreateAishaScheduler();

  const [isScheduling, setIsScheduling] = useState(false);
  const [currentSchedulingItem, setCurrentSchedulingItem] = useState<{
    platform: string;
    accountName: string;
  } | null>(null);
  const [scheduleResults, setScheduleResults] = useState<ScheduleResult[] | null>(null);

  // Conflict state
  const [conflictItems, setConflictItems] = useState<ConflictItem[]>([]);
  const [pendingResults, setPendingResults] = useState<ScheduleResult[]>([]);
  const [pendingContentId, setPendingContentId] = useState<number | null>(null);
  const [savedNewContent, setSavedNewContent] = useState(false);

  const resetResults = useCallback(() => {
    setScheduleResults(null);
    setConflictItems([]);
    setPendingResults([]);
    setPendingContentId(null);
    setSavedNewContent(false);
  }, []);

  const finishWithResults = useCallback(
    (results: ScheduleResult[], contentId: number, wasNewContent: boolean) => {
      setIsScheduling(false);
      setCurrentSchedulingItem(null);
      setScheduleResults(results);

      const successCount = results.filter((r) => r.success).length;
      const failureCount = results.filter((r) => !r.success).length;

      if (failureCount === 0) {
        posthog.capture("post_scheduled", {
          content_id: contentId,
          scheduled_count: successCount,
          platforms: results.filter((r) => r.success).map((r) => r.platform),
        });
        toast.success(`Successfully scheduled to ${successCount} account${successCount > 1 ? "s" : ""}`);
        setTimeout(() => {
          onOpenChange(false);
          onScheduleSuccess?.();
        }, 2000);
      } else {
        if (wasNewContent && successCount === 0) {
          deleteAishaAIContent(contentId).catch(() => {});
        }
        if (successCount > 0) {
          toast.warning(`Scheduled to ${successCount}. ${failureCount} failed.`);
        }
      }
    },
    [onOpenChange, onScheduleSuccess],
  );

  const handleConfirmSchedule = useCallback(
    async (scheduleItems: ScheduleItem[]) => {
      let contentId = bentoAIContentIdProp;
      let isNewContent = false;
      if (!contentId) {
        if (!onSaveContent) return;
        setIsScheduling(true);
        try {
          contentId = await onSaveContent();
          isNewContent = true;
        } catch {
          toast.error("Failed to save content. Please try again.");
          setIsScheduling(false);
          return;
        }
      }

      setIsScheduling(true);
      const results: ScheduleResult[] = [];
      const conflicts: ConflictItem[] = [];

      for (let i = 0; i < scheduleItems.length; i++) {
        const item = scheduleItems[i];
        setCurrentSchedulingItem({
          platform: item.platform,
          accountName: item.accountName,
        });

        try {
          await createScheduler.mutateAsync({
            whenToPublish: formatDateForBackend(new Date(item.whenToPublish)),
            platform: item.platform,
            userPageTokenId: item.userPageTokenId,
            bentoAIContentId: contentId,
            forceCreate: false,
          });
          results.push({
            platform: item.platform,
            accountName: item.accountName,
            success: true,
          });
        } catch (error: unknown) {
          if (isConflictError(error)) {
            conflicts.push({
              platform: item.platform,
              accountName: item.accountName,
              whenToPublish: item.whenToPublish,
              userPageTokenId: item.userPageTokenId,
              bentoAIContentId: contentId,
            });
          } else {
            const errorMsg = getErrorMessage(error);
            results.push({
              platform: item.platform,
              accountName: item.accountName,
              success: false,
              error: errorMsg,
            });
          }
        }
      }

      if (conflicts.length > 0) {
        // Pause and ask user before retrying conflicts
        setIsScheduling(false);
        setCurrentSchedulingItem(null);
        setConflictItems(conflicts);
        setPendingResults(results);
        setPendingContentId(contentId);
        setSavedNewContent(isNewContent);
      } else {
        finishWithResults(results, contentId, isNewContent);
      }
    },
    [bentoAIContentIdProp, onSaveContent, createScheduler, finishWithResults],
  );

  const handleForceSchedule = useCallback(async () => {
    if (conflictItems.length === 0 || pendingContentId === null) return;

    setIsScheduling(true);
    const results = [...pendingResults];

    for (let i = 0; i < conflictItems.length; i++) {
      const item = conflictItems[i];
      setCurrentSchedulingItem({
        platform: item.platform,
        accountName: item.accountName,
      });

      try {
        await createScheduler.mutateAsync({
          whenToPublish: formatDateForBackend(new Date(item.whenToPublish)),
          platform: item.platform,
          userPageTokenId: item.userPageTokenId,
          bentoAIContentId: item.bentoAIContentId,
          forceCreate: true,
        });
        results.push({
          platform: item.platform,
          accountName: item.accountName,
          success: true,
        });
      } catch (error: unknown) {
        const errorMsg = getErrorMessage(error);
        results.push({
          platform: item.platform,
          accountName: item.accountName,
          success: false,
          error: errorMsg,
        });
      }
    }

    setConflictItems([]);
    setPendingResults([]);
    finishWithResults(results, pendingContentId, savedNewContent);
  }, [conflictItems, pendingContentId, pendingResults, savedNewContent, createScheduler, finishWithResults]);

  const handleCancelConflicts = useCallback(() => {
    if (pendingContentId === null) return;

    // Treat conflicts as cancelled, show whatever succeeded so far
    const results = [
      ...pendingResults,
      ...conflictItems.map((c) => ({
        platform: c.platform,
        accountName: c.accountName,
        success: false as const,
        error: "Skipped - scheduling conflict",
      })),
    ];

    setConflictItems([]);
    setPendingResults([]);
    finishWithResults(results, pendingContentId, savedNewContent);
  }, [conflictItems, pendingContentId, pendingResults, savedNewContent, finishWithResults]);

  return {
    isScheduling,
    currentSchedulingItem,
    scheduleResults,
    conflictItems,
    handleConfirmSchedule,
    handleForceSchedule,
    handleCancelConflicts,
    resetResults,
  };
}
