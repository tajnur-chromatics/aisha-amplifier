"use client";

import { CircleAlert, RefreshCw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { type AnimatedTab, AnimatedTabs } from "@/components/ui/animated-tabs";
import { Button } from "@/components/ui/button";
import { AllBrandsTableSection } from "@/features/brand-analytics/components/sections/all-brands-table-section";
import { ContentStatsSection } from "@/features/brand-analytics/components/sections/content-stats-section";
import { EngagementTrendSection } from "@/features/brand-analytics/components/sections/engagement-trend-section";
import { HealthScoreSection } from "@/features/brand-analytics/components/sections/health-score-section";
import { OverviewStatsSection } from "@/features/brand-analytics/components/sections/overview-stats-section";
import { PlatformBreakdownSection } from "@/features/brand-analytics/components/sections/platform-breakdown-section";
import { TopPostsSection } from "@/features/brand-analytics/components/sections/top-posts-section";
import { TrendChartsSection } from "@/features/brand-analytics/components/sections/trend-charts-section";
import { AnalyticsSkeleton, BrandAnalyticsSkeleton } from "@/features/brand-analytics/components/ui/analytics-skeleton";
import { BrandSelector } from "@/features/brand-analytics/components/ui/brand-selector";
import { PeriodSelector } from "@/features/brand-analytics/components/ui/period-selector";
import { useAllBrandsAnalytics } from "@/features/brand-analytics/hooks/use-all-brands-analytics";
import { useBrandAnalytics } from "@/features/brand-analytics/hooks/use-brand-analytics";
import type { AnalyticsPeriod } from "@/features/brand-analytics/types/brand-analytics.types";
import { cn } from "@/lib/utils";

const BRAND_TABS: AnimatedTab[] = [
  { id: "overview", label: "Overview" },
  { id: "platforms", label: "Platforms" },
  { id: "content", label: "Content" },
  { id: "top-posts", label: "Top Posts" },
];

export function BrandAnalyticsContainer() {
  const [selectedPeriod, setSelectedPeriod] = useState<AnalyticsPeriod>("30d");
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  const {
    data: brandData,
    isLoading: isBrandLoading,
    isFetching: isBrandFetching,
    error: brandError,
    refetch: refetchBrand,
  } = useBrandAnalytics(selectedBrandId, selectedPeriod);

  const {
    data: allBrandsData,
    isLoading: isAllBrandsLoading,
    isFetching: isAllBrandsFetching,
    error: allBrandsError,
    refetch: refetchAllBrands,
  } = useAllBrandsAnalytics(selectedPeriod, !selectedBrandId);

  const isLoading = selectedBrandId ? isBrandLoading : isAllBrandsLoading;
  const isFetching = selectedBrandId ? isBrandFetching : isAllBrandsFetching;
  const error = selectedBrandId ? brandError : allBrandsError;

  const handleRefresh = () => {
    if (selectedBrandId) {
      refetchBrand();
    } else {
      refetchAllBrands();
    }
  };

  const handleBrandChange = (brandId: number | null) => {
    setSelectedBrandId(brandId);
    setActiveTab("overview");
  };

  return (
    <div className="space-y-5">
      {/* Header row: title + controls */}
      <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            {selectedBrandId && brandData
              ? `Performance insights for ${brandData.brandName}`
              : "Performance overview across all your brands"}
          </p>
        </div>

        {/* Unified control bar: brand selector | period | refresh */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <BrandSelector selectedBrandId={selectedBrandId} onBrandChange={handleBrandChange} />
          <div className="w-px h-6 bg-border/50 hidden xl:block" />
          <PeriodSelector value={selectedPeriod} onChange={setSelectedPeriod} />
          <button
            type="button"
            onClick={handleRefresh}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer shrink-0"
            aria-label="Refresh analytics"
            data-testid="refresh-analytics"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && !isLoading && (
        <Alert variant="destructive">
          <CircleAlert className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>Failed to load analytics data.</span>
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Loading State */}
      {isLoading && (selectedBrandId ? <BrandAnalyticsSkeleton /> : <AnalyticsSkeleton />)}

      {/* All Brands View */}
      {!isLoading && !selectedBrandId && allBrandsData && (
        <motion.div
          key="all-brands"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <OverviewStatsSection combined={allBrandsData.combined} />
          <section className="space-y-3">
            <SectionLabel title="Content Pipeline" subtitle="Content generation and publishing activity" />
            <ContentStatsSection contentStats={allBrandsData.contentStats} />
          </section>
          <section className="space-y-3">
            <SectionLabel title="Brand Comparison" subtitle="Performance breakdown by brand" />
            <AllBrandsTableSection brands={allBrandsData.brands} onViewBrand={handleBrandChange} />
          </section>
        </motion.div>
      )}

      {/* Single Brand View */}
      {!isLoading && selectedBrandId && brandData && (
        <motion.div
          key={`brand-${selectedBrandId}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-5"
        >
          <AnimatedTabs
            tabs={BRAND_TABS}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            className="justify-center sm:justify-start dark:bg-muted-foreground/10"
          />

          <div className="min-h-[500px]">
            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <OverviewStatsSection
                    combined={brandData.combined}
                    engagementChangePercent={brandData.engagementTrend.engagementChangePercent}
                  />
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <HealthScoreSection healthScore={brandData.healthScore} />
                    <EngagementTrendSection
                      engagementTrend={brandData.engagementTrend}
                      selectedPeriod={selectedPeriod}
                    />
                  </div>
                  <TrendChartsSection platforms={brandData.platforms} />
                </motion.div>
              )}

              {activeTab === "platforms" && (
                <motion.div
                  key="platforms"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <PlatformBreakdownSection platforms={brandData.platforms} />
                </motion.div>
              )}

              {activeTab === "content" && (
                <motion.div
                  key="content"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <ContentStatsSection contentStats={brandData.contentStats} />
                </motion.div>
              )}

              {activeTab === "top-posts" && (
                <motion.div
                  key="top-posts"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <TopPostsSection platforms={brandData.platforms} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function SectionLabel({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
    </div>
  );
}
