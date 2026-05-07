"use client";

import CalenderBlur from "@/assets/icons/icons-v2/calender-blur";
import ChartBlur from "@/assets/icons/icons-v2/chart-blur";
import MessageBlur from "@/assets/icons/icons-v2/message-blur";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import SettingsBlur from "@/assets/icons/icons-v2/settings-blur";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { PendingDecisionsSection } from "@/features/dashboard/components/pending-decisions-section";
import { useAutomationStatus } from "@/features/dashboard/hooks/use-automation-status";
import { useDashboardBrands } from "@/features/dashboard/hooks/use-dashboard-brands";
import { usePendingDecisions } from "@/features/dashboard/hooks/use-pending-decisions";
import { useToggleAutomation } from "@/features/dashboard/hooks/use-toggle-automation";
import { useUpcomingAiActivity } from "@/features/dashboard/hooks/use-upcoming-ai-activity";
import {
  ActivityCategory,
  ActivityType,
  DashboardActivity,
} from "@/features/dashboard/types";
import { usePostingTimes, useUpsertPostingTime } from "@/features/posting-time";
import { Loader2, Pause, Play } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { AIPostDetail } from "../hooks/use-ai-planning-deprec";
import { useAiPlanning } from "../hooks/use-ai-planning-deprec";
import { useBrandConnectedPages } from "../hooks/use-brands";
import { AIPostDetailPanel } from "./ai-post-detail-panel-deprec";

// --- Main component ---
const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export function AIPlanningPlaceholder() {
  const {
    data,
    isLoading,
    rejectDecision: _rejectDecision,
    regeneratePlan,
    editPlan,
    isRegenerating,
    approveAll: _approveAll,
  } = useAiPlanning();

  const params = useParams();
  const brandId = params.brandId ? Number(params.brandId) : undefined;

  const { data: automationStatus, isLoading: isStatusLoading } =
    useAutomationStatus({ brandId });
  const { toggleMutation } = useToggleAutomation();

  const isAutomationEnabled =
    (automationStatus?.pagesWithAutoGenerationEnabled ?? 0) > 0 ||
    (automationStatus?.pagesWithAutooPublishEnabled ?? 0) > 0 ||
    (automationStatus?.pagesWithAutoReplyEnabled ?? 0) > 0;

  const isBrandToggling = toggleMutation.isPending;
  const { data: pendingDecisions } = usePendingDecisions(brandId);
  const { data: brandsData } = useDashboardBrands(brandId);
  const { data: upcomingActivities } = useUpcomingAiActivity(brandId);
  const [selectedDetail, setSelectedDetail] = useState<AIPostDetail | null>(
    null,
  );
  const { data: connectedPagesData } = useBrandConnectedPages(brandId);

  const firstPageTokenId = useMemo(() => {
    return (
      connectedPagesData
        ?.flatMap((token) => token.connectedPages)
        ?.find((page) => page.isConnected)?.userPageTokenId ?? null
    );
  }, [connectedPagesData]);

  const { mutate: upsertPostingTime, isPending: isUpserting } =
    useUpsertPostingTime();

  const { data: postingTimesData, refetch: refetchPostingTimes } =
    usePostingTimes(firstPageTokenId, !!firstPageTokenId);
  // for preventing infinite loop of upsert -> refetch -> upsert
  const hasAttemptedUpsert = useRef(false);

  useEffect(() => {
    if (
      firstPageTokenId &&
      postingTimesData &&
      postingTimesData.length === 0 &&
      !isUpserting &&
      !hasAttemptedUpsert.current
    ) {
      hasAttemptedUpsert.current = true;
      upsertPostingTime(
        { userPageTokenId: firstPageTokenId },
        { onSuccess: () => refetchPostingTimes() },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postingTimesData, firstPageTokenId]);

  const formatTimeRange = (hourUtc: number) => {
    const start = (hourUtc - 1 + 24) % 24;
    const end = (hourUtc + 1) % 24;

    const format = (h: number) => {
      const period = h < 12 ? "AM" : "PM";
      const display = h === 0 ? 12 : h > 12 ? h - 12 : h;
      return `${display}${period}`;
    };

    return `${format(start)}-${format(end)}`;
  };

  const handleToggleBrand = () => {
    if (!brandId) return;
    const enable = !isAutomationEnabled;
    toggleMutation.mutate({
      brandId,
      userPageTokenId: null,
      enableAutoGeneration: enable,
      enableAutoPublish: enable,
      enableAutoReply: enable,
    });
  };

  const _handleComingSoon = () => {
    toast.info("Coming soon!");
  };

  if (isLoading || !data) {
    return (
      <div className="flex-1 flex min-h-0">
        <div className="flex-1 overflow-auto p-3 sm:p-4 space-y-3 sm:space-y-4">
          {/* Hero Banner Skeleton */}
          <div className="rounded-[1.25rem] p-[0.188rem] bg-white dark:bg-card relative overflow-hidden">
            <div className="relative rounded-[1.125rem] p-3 sm:p-4">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                <div className="space-y-2.5 sm:space-y-3.5 w-full">
                  {/* Badge + Toggle row */}
                  <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-9 w-32 rounded-full" />
                    <Skeleton className="h-10 w-44 rounded-lg" />
                  </div>

                  {/* Description + Counts */}
                  <div className="space-y-1.5 sm:space-y-2">
                    <Skeleton className="h-5 sm:h-6 w-full max-w-md" />
                    <Skeleton className="h-5 sm:h-6 w-3/4 max-w-sm" />
                    <Skeleton className="h-4 sm:h-5 w-28" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cards Grid Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left Column - Today's AI Plan Skeleton */}
            <div className="rounded-2xl border border-white dark:border-border bg-[#F6F6F6] dark:bg-card p-3 sm:p-4 space-y-3 sm:space-y-4">
              <Skeleton className="h-7 w-40" />
              <div className="space-y-3 sm:space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-white/5"
                  >
                    <Skeleton className="rounded-lg w-12 h-12 shrink-0" />
                    <div className="flex flex-col gap-2 flex-1">
                      <Skeleton className="h-5 w-3/5" />
                      <Skeleton className="h-3.5 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column - Pending AI Decisions Skeleton */}
            <div className="rounded-2xl border border-white dark:border-border bg-[#F6F6F6] dark:bg-card p-3 sm:p-4 space-y-3 sm:space-y-4">
              <Skeleton className="h-7 w-52" />
              <div className="space-y-3 sm:space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-white/5"
                  >
                    <Skeleton className="rounded-lg w-12 h-12 shrink-0" />
                    <div className="flex flex-col gap-2 flex-1">
                      <Skeleton className="h-5 w-2/3" />
                      <Skeleton className="h-3.5 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Growth Opportunity Signals Skeleton */}
          <div className="rounded-2xl border border-white dark:border-border bg-[#F6F6F6] dark:bg-card p-3 sm:p-4 space-y-3 sm:space-y-5">
            <Skeleton className="h-7 w-64" />
            <div className="grid gap-1 mb-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl mb-3">
                  <div className="rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 p-5 pb-3">
                          <Skeleton className="h-7 w-28" />
                          <Skeleton className="h-5 w-24" />
                        </div>
                        <div className="pl-5">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Skeleton className="w-5 h-5 rounded-full" />
                              <Skeleton className="h-4 w-24" />
                            </div>
                            <div className="h-8 border" />
                            <div className="flex items-center gap-2">
                              <Skeleton className="w-5 h-5 rounded-full" />
                              <Skeleton className="h-4 w-24" />
                            </div>
                          </div>
                        </div>
                      </div>
                      <Skeleton className="h-8 w-12 rounded-xl mr-5" />
                    </div>
                    <br />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex min-h-0">
      {/* Main scrollable content */}
      <div className="flex-1 overflow-auto p-3 sm:p-4 space-y-3 sm:space-y-4">
        {/* Hero Banner */}
        <div className="rounded-[1.25rem] p-[0.188rem] bg-white dark:bg-card relative overflow-hidden ai-planning-glow-card">
          {/* Glassmorphic card */}
          <div className="relative rounded-[1.125rem] backdrop-blur-[10px] p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
              <div className="space-y-2.5 sm:space-y-3.5 w-full">
                {/* Badge */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 animated-border-2 w-fit rounded-full p-2">
                    <NewAiIcon className="text-[#EF4444] w-5 h-5" />
                    <span className="truncate text-gray-700 dark:text-gray-300">
                      AI Planning
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    disabled={isStatusLoading || isBrandToggling}
                    onClick={handleToggleBrand}
                    className="shrink-0 rounded-lg bg-white/30 dark:bg-white/10 hover:text-black text-black dark:text-white hover:dark:text-white border border-white/60 disabled:opacity-50"
                  >
                    {isBrandToggling ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isAutomationEnabled ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                    {isBrandToggling
                      ? isAutomationEnabled
                        ? "Pausing..."
                        : "Resuming..."
                      : isAutomationEnabled
                        ? "Pause Automation"
                        : "Resume Automation"}
                  </Button>
                </div>

                {/* Description + Counts */}
                <div className="space-y-1.5 sm:space-y-2">
                  <p className="text-base sm:text-lg md:text-xl font-medium max-w-md leading-[1.3] tracking-tight">
                    AI manages your publishing strategy. Review decisions and
                    approve changes.
                  </p>
                  <p className="text-sm sm:text-base md:text-lg font-medium text-muted-foreground tracking-tight">
                    <span className="font-semibold">
                      {pendingDecisions?.length || 0} pending
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Column - Today's AI Plan */}
          <div className="rounded-2xl border border-white dark:border-border bg-[#F6F6F6] dark:bg-card p-3 sm:p-4 space-y-3 sm:space-y-4">
            <h3 className="text-lg sm:text-xl font-medium leading-[1.2] tracking-tight">
              Today&apos;s AI Plan
            </h3>
            {upcomingActivities && upcomingActivities.length > 0 ? (
              <div className="max-h-125 overflow-y-auto space-y-3 sm:space-y-4 pr-1">
                {upcomingActivities.map((activity, index) => (
                  <DailyPlanItem
                    key={`${activity.activityType}-${index}`}
                    activity={activity}
                  />
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center">
                No upcoming activities planned
              </p>
            )}
          </div>

          {/* Right Column - Pending AI Decisions */}
          <PendingDecisionsSection brandsData={brandsData} />

          {/* Performance Risk Signals - Hidden */}
          {/* <div className="rounded-2xl border border-white dark:border-border bg-[#F6F6F6] dark:bg-card p-3 sm:p-4 space-y-3 sm:space-y-5">
              <h3 className="text-lg sm:text-xl font-semibold text-primary leading-[1.2] tracking-tight">
                Performance Risk Signals
              </h3>
              <div className="space-y-2">
                {data.riskSignals.map((signal) => (
                  <RiskSignalItem key={signal.id} signal={signal} />
                ))}
              </div>
            </div> */}
        </div>
        <div className="rounded-2xl border border-white dark:border-border bg-[#F6F6F6] dark:bg-card p-3 sm:p-4 space-y-3 sm:space-y-5">
          <h3 className="text-lg sm:text-xl font-medium leading-[1.2] tracking-tight">
            Growth Opportunity Signals Based on Past Posts, Reactions, Comments & Views
          </h3>
          <div className="grid gap-1 mb-5">
            {postingTimesData?.length ? (
              postingTimesData.slice(0, 4).map((item) => (
                <div
                  key={item.postingTimeId}
                  className="rounded-xl gradient-border-animated blue mb-3"
                >
                  <div className="rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 p-5 pb-3 ">
                          <h1 className="text-xl">
                            {DAY_NAMES[item.dayOfWeek]}
                          </h1>
                          <p className="text-base">
                            {formatTimeRange(item.hourUtc)}
                          </p>
                        </div>
                        <div className="pl-5">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <FacebookLogo className="w-5 h-5" />
                              <p className="text-sm font-medium">
                                {item.pageName}
                              </p>
                            </div>
                            <div className="h-8 border" />
                            <div className="flex items-center gap-2">
                              <InstagramLogo className="w-5 h-5" />
                              <p className="text-sm font-medium">
                                {item.instagramUserName}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="text-sm font-medium p-2 rounded-xl bg-info/20 mr-5">
                        {item.confidence * 100}%
                      </div>
                    </div>
                    <br />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No optimal posting times identified yet
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Detail panel as Sheet */}
      <Sheet
        open={!!selectedDetail}
        onOpenChange={(open) => !open && setSelectedDetail(null)}
      >
        <SheetContent
          side="right"
          className="w-full max-w-[100vw] sm:max-w-[31.25rem] p-0 gap-0 overflow-hidden bg-[#F6F6F6] dark:bg-accent [&>button]:hidden"
        >
          <SheetTitle className="sr-only">AI Post Details</SheetTitle>
          <SheetDescription className="sr-only">
            View AI planned post details
          </SheetDescription>
          {selectedDetail && (
            <AIPostDetailPanel
              detail={selectedDetail}
              onClose={() => setSelectedDetail(null)}
              onRegenerate={regeneratePlan}
              onEditSave={editPlan}
              isRegenerating={isRegenerating === selectedDetail.postingPlanId}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function getActivityIcon(activity: DashboardActivity) {
  if (activity.activityCategory === ActivityCategory.Analytics) {
    return <ChartBlur className="w-6 h-6" />;
  }
  if (activity.activityCategory === ActivityCategory.System) {
    return <SettingsBlur className="w-6 h-6" />;
  }
  switch (activity.activityType) {
    case ActivityType.PostScheduled:
    case ActivityType.PostPublished:
      return <CalenderBlur className="w-6 h-6" />;
    case ActivityType.AutoReplyBurst:
    case ActivityType.CommentMarkedCritical:
    case ActivityType.ReplyScheduled:
      return <MessageBlur className="w-6 h-6" />;
    case ActivityType.EngagementDropDetected:
      return <ChartBlur className="w-6 h-6" />;
    case ActivityType.ConnectionIssue:
      return <SettingsBlur className="w-6 h-6" />;
    default:
      return <CalenderBlur className="w-6 h-6" />;
  }
}

function DailyPlanItem({ activity }: { activity: DashboardActivity }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-white/5">
      <div className="rounded-lg w-12 h-12 flex items-center justify-center bg-[#EF44440D] shrink-0">
        {getActivityIcon(activity)}
      </div>
      <div>
        <h1>{activity.title}</h1>
        <p className="text-sm text-gray-500">{activity.description}</p>
      </div>
    </div>
  );
}
