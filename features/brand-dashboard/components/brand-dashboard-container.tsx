"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useBrandOverviewData } from "../hooks/use-brand-overview-data";
import { AiBehaviorControls } from "./ai-behavior-controls";
import { AiDailyPlanSection } from "./ai-daily-plan-section";
import { BrandPendingDecisionsSection } from "./brand-pending-decisions-section";
import { HeroSection } from "./hero-section";
import { OverviewSkeleton } from "./overview-skeleton";
import { PerformanceOverview } from "./performance-overview-section";
import { RecentAiActivity } from "./recent-ai-activity";
import { ScheduledPostsSection } from "./scheduled-posts-section";
import { WhyPlanDialog } from "./why-plan-dialog";

const PlatformPerformance = dynamic(() => import("./platform-performance").then((mod) => mod.PlatformPerformance), {
  ssr: false,
});

const BestContentFormats = dynamic(() => import("./best-content-formats").then((mod) => mod.BestContentFormats), {
  ssr: false,
});

export function BrandDashboardContainer() {
  const data = useBrandOverviewData();
  const [whyPlanOpen, setWhyPlanOpen] = useState(false);

  if (data.isPageLoading) return <OverviewSkeleton />;

  return (
    <>
      <HeroSection
        brand={data.brand}
        brandId={data.brandId}
        connectedAccounts={data.connectedAccounts}
        todaysPlan={data.todaysPlan}
        automationStatus={data.automationStatus}
        automationLevel={data.automationLevel}
        isStatusLoading={data.isStatusLoading}
        isTogglingFor={data.isTogglingFor}
        hasConnectedPages={data.connectedAccounts.length > 0}
        onToggleBrandAll={data.handleToggleBrandAll}
        onToggleFeature={data.handleToggleFeature}
        onWhyPlan={() => setWhyPlanOpen(true)}
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-3 mt-4">
        <div className="col-span-1 xl:col-span-3 flex flex-col">
          <PerformanceOverview brandId={data.brandId} />
          <AiDailyPlanSection upcomingActivities={data.upcomingActivities} onActivityChanged={data.refetchUpcoming} />
        </div>
        <AiBehaviorControls brand={data.brand} brandId={data.brandId} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 mt-3">
        <BrandPendingDecisionsSection brandId={data.brandId!} brandsData={data.brandsData} />

        <PlatformPerformance platformCards={data.platformCards} isLoading={data.isChartLoading} />
      </div>
      <div className="my-3">
        <BestContentFormats
          contentFormats={data.contentFormats}
          contentChartData={data.contentChartData}
          isLoading={data.isChartLoading}
        />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-3 mt-4">
        <ScheduledPostsSection brandId={data.brandId} brand={data.brand} />
        <RecentAiActivity recentActivities={data.recentActivities} isLoading={data.isRecentActivitiesLoading} />
      </div>

      <WhyPlanDialog open={whyPlanOpen} onOpenChange={setWhyPlanOpen} goalBreakdown={data.todaysPlan?.goalBreakdown} />
    </>
  );
}
