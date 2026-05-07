"use client";

import { AlertCircle, Pause, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { BRAND } from "@/constants/brand";
import { AiDailyPlanSection } from "@/features/dashboard/components/ai-daily-plan-section";
import { AishaActivitySection } from "@/features/dashboard/components/aisha-activity-section";
import { BrandActivitySection } from "@/features/dashboard/components/brand-activity-section";
import { DashboardStatsV2 } from "@/features/dashboard/components/dashboard-stats-v2";
import { PendingDecisionsSection } from "@/features/dashboard/components/pending-decisions-section";
import ShuffleCards, { ShuffleCardContent } from "@/features/dashboard/components/shuffle-cards";
import { useAutomationStatus } from "@/features/dashboard/hooks/use-automation-status";
import { useDashboardBrands } from "@/features/dashboard/hooks/use-dashboard-brands";
import { useDashboardSummary } from "@/features/dashboard/hooks/use-dashboard-summary";
import { usePendingDecisions } from "@/features/dashboard/hooks/use-pending-decisions";
import { useRecentAiActivity } from "@/features/dashboard/hooks/use-recent-ai-activity";
import { useToggleAutomation } from "@/features/dashboard/hooks/use-toggle-automation";
import { useUpcomingAiActivity } from "@/features/dashboard/hooks/use-upcoming-ai-activity";

/**
 * Dashboard Page
 *
 * Main landing page after user login showing AI-driven brand activity,
 * pending decisions, and real-time Aisha actions.
 */

export default function DashboardPage() {
  const router = useRouter();
  const { data: summaryData, isLoading: summaryLoading, error: summaryError } = useDashboardSummary();
  const { data: brandsData, isLoading: brandsLoading, error: brandsError } = useDashboardBrands();
  const { data: recentActivity } = useRecentAiActivity();
  const { data: upcomingActivity, totalItems: upcomingTotalItems } = useUpcomingAiActivity();
  const { data: pendingDecisions } = usePendingDecisions();

  const { data: globalAutomationStatus, isLoading: isGlobalStatusLoading } = useAutomationStatus();
  const { toggleMutation } = useToggleAutomation();

  const isAllAutomationEnabled =
    (globalAutomationStatus?.pagesWithAutoGenerationEnabled ?? 0) > 0 ||
    (globalAutomationStatus?.pagesWithAutooPublishEnabled ?? 0) > 0 ||
    (globalAutomationStatus?.pagesWithAutoReplyEnabled ?? 0) > 0;
  const isGlobalToggling = toggleMutation.isPending;

  const isLoading = summaryLoading || brandsLoading;
  const error = summaryError || brandsError;

  // Generate shuffle cards from summary data
  const shuffleCards = useMemo<ShuffleCardContent[]>(() => {
    if (!summaryData) {
      return [];
    }

    const cards: ShuffleCardContent[] = [];

    // Card 1: Operations Overview
    cards.push({
      id: 1,
      badge: "Aisha Operations Active",
      heading: `${BRAND.aiName} is actively running your brands today.`,
      description: summaryData.overallSummary,
      stats: `${summaryData.activeBrands} brand${summaryData.activeBrands !== 1 ? "s" : ""} running automation · ${summaryData.scheduledContentsToday} posts scheduled · ${summaryData.actionItems} action items`,
      primaryAction: {
        label: isAllAutomationEnabled ? "Pause all Automation" : "Resume all Automation",
        icon: isAllAutomationEnabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />,
        loadingLabel: isAllAutomationEnabled ? "Pausing..." : "Resuming...",
        isLoading: isGlobalToggling,
        disabled: isGlobalStatusLoading || isGlobalToggling,
        onClick: () => {
          const enable = !isAllAutomationEnabled;
          toggleMutation.mutate({
            brandId: null,
            userPageTokenId: null,
            enableAutoGeneration: enable,
            enableAutoPublish: enable,
            enableAutoReply: enable,
          });
        },
      },
      secondaryAction: {
        label: "View affected brands",
        onClick: () => router.push("/brands"),
      },
    });

    // Card 2: Content Queue
    if (summaryData.approvalsRequiredToday > 0) {
      cards.push({
        id: 2,
        badge: "Content Queue Ready",
        heading: "Your content pipeline is loaded.",
        description: "AI-generated posts are queued and ready for review across all connected brands.",
        stats: `${summaryData.scheduledContentsToday} posts queued · ${summaryData.activeBrands} brands covered · ${summaryData.approvalsRequiredToday} awaiting approval`,
        primaryAction: {
          label: "Review Queue",
          onClick: () => router.push("/ai-assisted-drafts"),
        },
        secondaryAction: {
          label: "View brands",
          onClick: () => router.push("/brands"),
        },
      });
    }

    // Card 3: Action Items Alert
    if (summaryData.actionItems > 0) {
      cards.push({
        id: 3,
        badge: "Action Required",
        heading: `${summaryData.actionItems} items need your attention.`,
        description: "Review pending decisions, failed posts, or critical comments that require human oversight.",
        stats: `${pendingDecisions?.length ?? 0} pending decisions · ${summaryData.actionsToday} actions today`,
        primaryAction: {
          label: "Review Now",
          onClick: () => router.push("/control-center"),
        },
        secondaryAction: {
          label: "Dismiss for now",
          onClick: () => {},
        },
      });
    }

    // If no dynamic cards, add a default welcome card
    if (cards.length === 0) {
      cards.push({
        id: 1,
        badge: "Getting Started",
        heading: "Welcome to Aisha Amplifier!",
        description: `Connect your social media accounts and let ${BRAND.aiName} help you manage your brand presence.`,
        stats: "0 brands connected · Set up your first brand to get started",
        primaryAction: {
          label: "Add Brand",
          onClick: () => router.push("/brands/new"),
        },
      });
    }

    return cards;
  }, [
    summaryData,
    pendingDecisions,
    router,
    isAllAutomationEnabled,
    isGlobalToggling,
    isGlobalStatusLoading,
    toggleMutation,
  ]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6">
        <Alert variant="destructive">
          <AlertCircle className="h-5 w-5" />
          <AlertDescription className="text-sm">
            Failed to load dashboard data. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Section: Shuffle Cards + Stats */}
      <div className="rounded-3xl gradient-border-wrapper">
        <div className="rounded-[calc(1.5rem-2px)] p-4 sm:p-5 pb-4 md:pb-0 bg-white dark:bg-gray-900">
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_auto] items-end gap-4 pb-4 xl:pb-0">
            {/* Shuffle Cards */}
            <div>
              <ShuffleCards cards={shuffleCards} />
            </div>

            {/* Stats */}
            <div className="xl:pb-4">
              <DashboardStatsV2
                timesSavedThisMonth={summaryData?.timesSavedThisMonth ?? 0}
                timesSavedLastMonth={summaryData?.timesSavedLastMonth ?? 0}
                actionsToday={summaryData?.actionsToday ?? 0}
                approvalsRequiredToday={summaryData?.approvalsRequiredToday ?? 0}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: AI-Driven Brand Activity + Pending Decisions */}
      <div className="grid xl:grid-cols-5 gap-5">
        <div className="xl:col-span-3">
          <BrandActivitySection
            brands={brandsData?.brandSummaries ?? []}
            onViewAllBrands={() => router.push("/brands")}
            onReviewBrand={(brand) => router.push(`/brands/${brand.brandId}/overview`)}
          />
        </div>
        <div className="xl:col-span-2">
          <PendingDecisionsSection brandsData={brandsData} />
        </div>
      </div>

      {/* Row 3: What Aisha is doing + AI Daily Plan */}
      <div className="grid xl:grid-cols-2 gap-5">
        <AishaActivitySection
          activities={recentActivity ?? []}
          onActivityClick={(activity) => router.push(`/brands/${activity.brandId}/overview`)}
        />
        <AiDailyPlanSection upcomingActivities={upcomingActivity ?? []} totalActivities={upcomingTotalItems} />
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Hero skeleton */}
      <div className="rounded-3xl bg-white dark:bg-gray-900 p-5">
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_auto] items-end gap-4">
          <div>
            <Skeleton className="h-[325px] w-full rounded-3xl" />
          </div>
          <div>
            <Skeleton className="h-32 w-[320px] rounded-xl" />
          </div>
        </div>
      </div>

      {/* Row 2 skeleton */}
      <div className="grid md:grid-cols-5 gap-5">
        <div className="md:col-span-3">
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
        <div className="md:col-span-2">
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>

      {/* Row 3 skeleton */}
      <div className="grid md:grid-cols-2 gap-5">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    </div>
  );
}
