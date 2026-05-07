"use client";

import { useMemo } from "react";
import { useBrandContext } from "@/context/brand-context";
import { useBestContentChartData } from "@/features/brand/hooks/use-best-content-chart-data";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import type { ContentChartEntry } from "@/features/brand/types";
import { useBrandPlans } from "@/features/brand-plan/hooks";
import { useAutomationStatus } from "@/features/dashboard/hooks/use-automation-status";
import { useDashboardBrands } from "@/features/dashboard/hooks/use-dashboard-brands";
import { usePendingDecisions } from "@/features/dashboard/hooks/use-pending-decisions";
import type { AIPlanningHeader, PerformanceCard, PerformanceData, PlanData } from "../types";

/** Capitalize first letter of each word */
function capitalize(s: string): string {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Normalize array of numbers to 0–1 range */
function normalizePoints(values: number[]): number[] {
  if (values.length < 2) return values.map(() => 0.5);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min;
  if (range === 0) return values.map(() => 0.5);
  return values.map((v) => (v - min) / range);
}

/** Group daily entries by timePeriod, sort chronologically */
function groupByDay(entries: ContentChartEntry[]) {
  const dayMap = new Map<string, ContentChartEntry[]>();
  for (const entry of entries) {
    if (!dayMap.has(entry.timePeriod)) {
      dayMap.set(entry.timePeriod, []);
    }
    dayMap.get(entry.timePeriod)!.push(entry);
  }
  return [...dayMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, items]) => ({ day, items }));
}

/** Group monthly entries by timePeriod, sort chronologically */
function groupByMonth(entries: ContentChartEntry[]) {
  const monthMap = new Map<string, number[]>();
  for (const entry of entries) {
    if (!monthMap.has(entry.timePeriod)) {
      monthMap.set(entry.timePeriod, []);
    }
    monthMap.get(entry.timePeriod)!.push(entry.avgEngagementRate);
  }
  return [...monthMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, rates]) => ({
      month,
      avg: rates.reduce((a, b) => a + b, 0) / rates.length,
    }));
}

/** Count daily entries per month (YYYY-MM) for delta computation */
function countByMonth(entries: ContentChartEntry[]): { month: string; count: number }[] {
  const monthMap = new Map<string, number>();
  for (const entry of entries) {
    const month = entry.timePeriod.slice(0, 7); // YYYY-MM
    monthMap.set(month, (monthMap.get(month) ?? 0) + 1);
  }
  return [...monthMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, count]) => ({ month, count }));
}

/**
 * Compute month-over-month delta string + direction.
 * Falls back to "New this month" for single month, "—" for no data.
 */
function computeMonthlyDelta(sorted: { avg: number }[]): {
  delta: string;
  isPositive: boolean;
} {
  if (sorted.length >= 2) {
    const prev = sorted[sorted.length - 2].avg;
    const curr = sorted[sorted.length - 1].avg;
    if (prev > 0) {
      const pctChange = ((curr - prev) / prev) * 100;
      const sign = pctChange >= 0 ? "↑" : "↓";
      return {
        delta: `${sign} ${Math.abs(pctChange).toFixed(1)}% vs last month`,
        isPositive: pctChange >= 0,
      };
    }
  }
  if (sorted.length === 1) {
    return { delta: "New this month", isPositive: true };
  }
  return { delta: "—", isPositive: true };
}

/** Compute delta from monthly entry counts */
function computeCountDelta(months: { count: number }[]): {
  delta: string;
  isPositive: boolean;
} {
  if (months.length >= 2) {
    const prev = months[months.length - 2].count;
    const curr = months[months.length - 1].count;
    if (prev > 0) {
      const pctChange = ((curr - prev) / prev) * 100;
      const sign = pctChange >= 0 ? "↑" : "↓";
      return {
        delta: `${sign} ${Math.abs(pctChange).toFixed(0)}% vs last month`,
        isPositive: pctChange >= 0,
      };
    }
    // prev was 0, curr exists
    return { delta: "New this month", isPositive: true };
  }
  if (months.length === 1) {
    return { delta: "New this month", isPositive: true };
  }
  return { delta: "—", isPositive: true };
}

interface SparklineResult {
  sparklinePoints: number[];
  delta: string;
  isPositive: boolean;
}

type ChartDataResult = ReturnType<typeof useBestContentChartData>["data"];

/**
 * Scheduled sparkline: daily content entry count from contentDailyAverages
 * (each entry = a content type that was active that day → proxy for post activity)
 */
function computeScheduledSparkline(data: ChartDataResult): SparklineResult {
  const daily = data?.contentDailyAverages;
  if (!daily?.length) {
    return { sparklinePoints: [], delta: "—", isPositive: true };
  }
  const days = groupByDay(daily);
  const values = days.map((d) => d.items.length);
  const months = countByMonth(daily);
  const { delta, isPositive } = computeCountDelta(months);
  return {
    sparklinePoints: normalizePoints(values),
    delta,
    isPositive,
  };
}

/**
 * Published sparkline: daily platform entry count from platformDailyAverages
 * (each entry = a platform that published content that day)
 */
function computePublishedSparkline(data: ChartDataResult): SparklineResult {
  const daily = data?.platformDailyAverages;
  if (!daily?.length) {
    return { sparklinePoints: [], delta: "—", isPositive: true };
  }
  const days = groupByDay(daily);
  const values = days.map((d) => d.items.length);
  const months = countByMonth(daily);
  const { delta, isPositive } = computeCountDelta(months);
  return {
    sparklinePoints: normalizePoints(values),
    delta,
    isPositive,
  };
}

/**
 * Engagement sparkline: daily avg engagement rate + real month-over-month delta
 */
function computeEngagementSparkline(data: ChartDataResult): SparklineResult {
  const daily = data?.contentDailyAverages;
  const monthly = data?.contentMonthlyAverages;

  // Sparkline from daily data
  let sparklinePoints: number[] = [];
  if (daily?.length) {
    const days = groupByDay(daily);
    const values = days.map((d) => d.items.reduce((sum, e) => sum + e.avgEngagementRate, 0) / d.items.length);
    sparklinePoints = normalizePoints(values);
  }

  // Delta from monthly data
  if (monthly?.length) {
    const sorted = groupByMonth(monthly);
    const { delta, isPositive } = computeMonthlyDelta(sorted);
    return { sparklinePoints, delta, isPositive };
  }

  return { sparklinePoints, delta: "—", isPositive: true };
}

/**
 * Best Format sparkline: daily engagement for the winning content type
 */
function computeBestFormatSparkline(data: ChartDataResult, bestType: string): number[] {
  const daily = data?.contentDailyAverages;
  if (!daily?.length || bestType === "—") return [];

  const filtered = daily
    .filter((e) => e.contentType === bestType)
    .sort((a, b) => a.timePeriod.localeCompare(b.timePeriod));

  if (filtered.length < 2) return [];
  return normalizePoints(filtered.map((e) => e.avgEngagementRate));
}

function findBestFormat(data: ChartDataResult): { format: string; rate: number } {
  if (!data?.contentDailyAverages?.length) {
    return { format: "—", rate: 0 };
  }

  const typeMap = new Map<string, number[]>();
  for (const entry of data.contentDailyAverages) {
    if (!typeMap.has(entry.contentType)) {
      typeMap.set(entry.contentType, []);
    }
    typeMap.get(entry.contentType)!.push(entry.avgEngagementRate);
  }

  let bestType = "—";
  let bestRate = 0;
  for (const [type, rates] of typeMap) {
    const avg = rates.reduce((a, b) => a + b, 0) / rates.length;
    if (avg > bestRate) {
      bestRate = avg;
      bestType = type;
    }
  }

  return { format: bestType, rate: bestRate };
}

export function useAiPlanningData(brandId: number | null) {
  const { selectedBrand } = useBrandContext();
  const safeBrandId = brandId ?? undefined;

  const { data: connectedPagesData, isLoading: pagesLoading } = useConnectedPages(safeBrandId);
  const { data: automationStatus, isLoading: automationLoading } = useAutomationStatus({
    brandId: safeBrandId,
    enabled: brandId !== null,
  });
  const { data: brandsData, isLoading: brandsLoading } = useDashboardBrands({
    brandId: safeBrandId,
    enabled: brandId !== null,
  });
  const { data: chartData, isLoading: chartLoading } = useBestContentChartData(safeBrandId);
  const { data: brandPlans, isLoading: plansLoading } = useBrandPlans(safeBrandId);
  const { data: pendingDecisions, isLoading: decisionsLoading } = usePendingDecisions(safeBrandId, {
    enabled: brandId !== null,
  });

  const isLoading =
    pagesLoading || automationLoading || brandsLoading || chartLoading || plansLoading || decisionsLoading;

  // Header
  const header = useMemo((): AIPlanningHeader => {
    const platformCount =
      connectedPagesData?.flatMap((token) => token.connectedPages)?.filter((page) => page.isConnected).length ?? 0;

    const isActive =
      (automationStatus?.pagesWithAutoGenerationEnabled ?? 0) > 0 ||
      (automationStatus?.pagesWithAutooPublishEnabled ?? 0) > 0 ||
      (automationStatus?.pagesWithAutoReplyEnabled ?? 0) > 0;

    return {
      brandName: selectedBrand?.name ?? "Your Brand",
      platformCount,
      isAutomationActive: isActive,
    };
  }, [connectedPagesData, automationStatus, selectedBrand]);

  // Performance cards — all sparklines from real API data
  const performance = useMemo((): PerformanceData => {
    const brandSummary = brandsData?.brandSummaries?.[0];
    const best = findBestFormat(chartData);

    const scheduled = computeScheduledSparkline(chartData);
    const published = computePublishedSparkline(chartData);
    const engagement = computeEngagementSparkline(chartData);
    const bestFormatSparkline = computeBestFormatSparkline(chartData, best.format);

    const cards: PerformanceCard[] = [
      {
        label: "Scheduled",
        value: String(brandSummary?.postScheduledCount ?? 0),
        delta: scheduled.delta,
        isPositive: scheduled.isPositive,
        color: "green",
        sparklinePoints: scheduled.sparklinePoints,
      },
      {
        label: "Published",
        value: String(brandSummary?.postPublishedCount ?? 0),
        delta: published.delta,
        isPositive: published.isPositive,
        color: "purple",
        sparklinePoints: published.sparklinePoints,
      },
      {
        label: "Engagement",
        value: `${(brandSummary?.engagementRate ?? 0).toFixed(2)}%`,
        delta: engagement.delta,
        isPositive: engagement.isPositive,
        color: "amber",
        sparklinePoints: engagement.sparklinePoints,
      },
      {
        label: "Best Format",
        value: capitalize(best.format),
        delta: `${best.rate.toFixed(2)}% engagement rate`,
        isPositive: true,
        color: "red",
        sparklinePoints: bestFormatSparkline,
      },
    ];

    return { cards };
  }, [brandsData, chartData]);

  // Plan data
  const plan = useMemo((): PlanData => {
    const latestPlan = brandPlans?.[0] ?? null;
    const connectedPages = connectedPagesData
      ?.flatMap((token) => token.connectedPages)
      ?.filter((page) => page.isConnected);
    const platforms: string[] = [];
    if (connectedPages?.length) {
      platforms.push("Facebook");
      if (connectedPages.some((page) => page.instagramUserId)) {
        platforms.push("Instagram");
      }
    }

    return {
      brandPlan: latestPlan,
      brandName: selectedBrand?.name ?? "Your Brand",
      platforms,
    };
  }, [brandPlans, connectedPagesData, selectedBrand]);

  return {
    header,
    performance,
    plan,
    brand: selectedBrand,
    pendingDecisions: pendingDecisions ?? [],
    isLoading,
    loading: {
      performance: brandsLoading || chartLoading,
      plan: plansLoading || pagesLoading,
      behavior: false, // brand comes from context, always available
      pendingDecisions: decisionsLoading,
    },
  };
}
