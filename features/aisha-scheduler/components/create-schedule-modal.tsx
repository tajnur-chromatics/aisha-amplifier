"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useBrandContext } from "@/context/brand-context";
import { useAiTimeOptions } from "@/features/aisha-scheduler/hooks/use-ai-time-options";
import { useScheduleForm } from "@/features/aisha-scheduler/hooks/use-schedule-form";
import { useScheduleSubmission } from "@/features/aisha-scheduler/hooks/use-schedule-submission";
import type { CreateScheduleModalProps, PlatformKey } from "@/features/aisha-scheduler/types/schedule.types";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import { useAllPostingTimes, useUpsertPostingTime } from "@/features/posting-time/hooks/use-posting-time";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import { ScheduleConflictDialog } from "./schedule-conflict-dialog";
import { ScheduleForm } from "./schedule-form";
import { ScheduleResultsView } from "./schedule-results-view";

type AiAnalysisStatus = "idle" | "analyzing" | "no-data";

export function CreateScheduleModal({
  open,
  onOpenChange,
  postType,
  platforms: platformsProp,
  bentoAIContentId,
  onScheduleSuccess,
  onSaveContent,
}: CreateScheduleModalProps) {
  const { selectedBrand } = useBrandContext();

  const { data: socialTokens, isLoading: isLoadingPages } = useConnectedPages(selectedBrand?.brandId);
  const { data: tiktokConnection } = useTikTokConnectionStatus();
  const { data: allPostingTimes, isLoading: isLoadingTimes, isFetching: isFetchingTimes } = useAllPostingTimes(open);
  const hasAiRecommendations = (allPostingTimes?.length ?? 0) > 0;

  const activePages = useMemo(() => {
    if (!socialTokens) return [];
    return socialTokens.flatMap((token) => token.connectedPages ?? []).filter((page) => page.isActive);
  }, [socialTokens]);

  const form = useScheduleForm({
    open,
    platformsProp,
    activePages,
    tiktokConnection,
    hasAiRecommendations,
    isLoadingTimes,
  });

  const aiTiming = useAiTimeOptions({
    allPostingTimes,
    accountSelections: form.accountSelections,
  });

  const submission = useScheduleSubmission({
    bentoAIContentId,
    onSaveContent,
    onScheduleSuccess,
    onOpenChange,
  });

  // Track AI analysis status per account: idle -> analyzing -> no-data (or options populated)
  const [analysisStatus, setAnalysisStatus] = useState<Record<number, AiAnalysisStatus>>({});
  const upsertedTokensRef = useRef<Set<number>>(new Set());
  const { mutateAsync: upsertPostingTime } = useUpsertPostingTime();

  // Reset tracking when modal opens
  useEffect(() => {
    if (open) {
      setAnalysisStatus({});
      upsertedTokensRef.current = new Set();
    }
  }, [open]);

  const getAiAnalysisStatus = useCallback(
    (userPageTokenId: number): AiAnalysisStatus => {
      return analysisStatus[userPageTokenId] ?? "idle";
    },
    [analysisStatus],
  );

  // Auto-select the best AI time for each checked account once posting times load.
  // When no options exist and upsert hasn't been attempted, trigger upsert to generate data.
  useEffect(() => {
    if (!open || form.timingMode !== "ai") return;

    const entries = Object.entries(form.accountSelections);
    if (entries.length === 0) return;

    for (const [key, sel] of entries) {
      if (!sel.checked || sel.whenToPublish) continue;

      const tokenId = Number(key.split("-").pop());
      if (Number.isNaN(tokenId)) continue;

      const options = aiTiming.getAiTimeOptions(tokenId);
      if (options.length > 0) {
        const [platform] = key.split("-") as [PlatformKey];
        form.handleAccountTimeSelect(platform, tokenId, options[0].value);
      } else if (!upsertedTokensRef.current.has(tokenId)) {
        // No options and haven't tried upsert yet - trigger backend generation
        upsertedTokensRef.current.add(tokenId);
        setAnalysisStatus((prev) => ({ ...prev, [tokenId]: "analyzing" }));
        upsertPostingTime({ userPageTokenId: tokenId }).catch(() => {
          setAnalysisStatus((prev) => ({ ...prev, [tokenId]: "no-data" }));
        });
      }
    }
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, form.timingMode, form.accountSelections, allPostingTimes, aiTiming.getAiTimeOptions]);

  // Clear analysis status for accounts that got options after refetch
  useEffect(() => {
    if (!allPostingTimes?.length) return;

    setAnalysisStatus((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const tokenId of Object.keys(next).map(Number)) {
        const options = aiTiming.getAiTimeOptions(tokenId);
        if (options.length > 0 && next[tokenId] !== "idle") {
          delete next[tokenId];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [allPostingTimes, aiTiming]);

  // After refetch settles, mark upserted tokens with no options as no-data
  useEffect(() => {
    if (isFetchingTimes) return;

    setAnalysisStatus((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const tokenId of Object.keys(next).map(Number)) {
        if (next[tokenId] === "analyzing" && upsertedTokensRef.current.has(tokenId)) {
          const options = aiTiming.getAiTimeOptions(tokenId);
          if (options.length === 0) {
            next[tokenId] = "no-data";
            changed = true;
          }
        }
      }
      return changed ? next : prev;
    });
  }, [isFetchingTimes, aiTiming]);

  const modalTitle = `Schedule ${postType}`;

  // Reset results when modal reopens so it shows the form, not stale results
  useEffect(() => {
    if (open) {
      submission.resetResults();
    }
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, submission.resetResults]);

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (submission.isScheduling) return;
        onOpenChange(value);
      }}
    >
      <DialogContent className="sm:max-w-[660px] max-h-[90vh] flex flex-col p-0 gap-0 [&>button]:cursor-pointer">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>{modalTitle}</DialogTitle>
          <DialogDescription>Choose when to publish your content</DialogDescription>
        </DialogHeader>

        {submission.scheduleResults ? (
          <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-5">
            <ScheduleResultsView
              results={submission.scheduleResults}
              onClose={() => {
                onOpenChange(false);
                onScheduleSuccess?.();
              }}
            />
          </div>
        ) : (
          <ScheduleForm
            postType={postType}
            brand={selectedBrand}
            isLoadingPages={isLoadingPages}
            isLoadingTimes={isLoadingTimes}
            isScheduling={submission.isScheduling}
            currentSchedulingItem={submission.currentSchedulingItem}
            canSchedule={form.canSchedule}
            timingMode={form.timingMode}
            hasAiRecommendations={hasAiRecommendations}
            selectedPlatforms={form.selectedPlatforms}
            accountSelections={form.accountSelections}
            tiktokSelected={form.tiktokSelected}
            tiktokWhenToPublish={form.tiktokWhenToPublish}
            tiktokManualDate={form.tiktokManualDate}
            tiktokManualTime={form.tiktokManualTime}
            addPlatformOpen={form.addPlatformOpen}
            platformConnectionStatus={form.platformConnectionStatus}
            platformsProp={platformsProp}
            tiktokConnection={tiktokConnection}
            setTimingMode={form.setTimingMode}
            setAddPlatformOpen={form.setAddPlatformOpen}
            handleTogglePlatform={form.handleTogglePlatform}
            handleAccountToggle={form.handleAccountToggle}
            handleAccountTimeSelect={form.handleAccountTimeSelect}
            handleAccountManualDate={form.handleAccountManualDate}
            handleAccountManualTime={form.handleAccountManualTime}
            setTiktokSelected={form.setTiktokSelected}
            setTiktokManualDate={form.setTiktokManualDate}
            setTiktokManualTime={form.setTiktokManualTime}
            setTiktokWhenToPublish={form.setTiktokWhenToPublish}
            getAccountsForPlatform={form.getAccountsForPlatform}
            getAiTimeOptions={aiTiming.getAiTimeOptions}
            getAiSuggestion={aiTiming.getAiSuggestion}
            getAiAnalysisStatus={getAiAnalysisStatus}
            getWhenToPublish={form.getWhenToPublish}
            onConfirm={submission.handleConfirmSchedule}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>

      <ScheduleConflictDialog
        open={submission.conflictItems.length > 0}
        onOpenChange={() => submission.handleCancelConflicts()}
        conflicts={submission.conflictItems}
        onConfirm={submission.handleForceSchedule}
        onCancel={submission.handleCancelConflicts}
        isScheduling={submission.isScheduling}
      />
    </Dialog>
  );
}
