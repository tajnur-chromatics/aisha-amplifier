"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { useBestContentChartData, useBrand, useConnectedPages } from "@/features/brand/hooks";
import { useBrandPlans, useOnDemandGeneratePlan } from "@/features/brand-plan/hooks";
import { useAutomationStatus } from "@/features/dashboard/hooks/use-automation-status";
import { useDashboardBrands } from "@/features/dashboard/hooks/use-dashboard-brands";
import { useRecentAiActivity } from "@/features/dashboard/hooks/use-recent-ai-activity";
import { useToggleAutomation } from "@/features/dashboard/hooks/use-toggle-automation";
import { useUpcomingAiActivity } from "@/features/dashboard/hooks/use-upcoming-ai-activity";
import { getAutomationLevel } from "@/features/dashboard/utils/get-automation-level";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import type { BrandOverviewData } from "../types";
import { CONTENT_COLORS, PLATFORM_ICONS } from "../utils";

export function useBrandOverviewData(): BrandOverviewData {
  const params = useParams();
  const brandId = params.brandId ? Number(params.brandId) : undefined;
  // --- Raw data hooks ---
  const { data: brand } = useBrand(brandId);
  const { data: connectedPages } = useConnectedPages(brandId);
  const { data: tikTokStatus } = useTikTokConnectionStatus();
  const { data: brandPlans, isLoading: isBrandPlansLoading } = useBrandPlans(brandId);
  const generatePlanMutation = useOnDemandGeneratePlan();
  const hasTriggeredGenerate = useRef(false);
  const { data: brandsData } = useDashboardBrands(brandId);
  const { data: upcomingActivities, refetch: refetchUpcoming } = useUpcomingAiActivity(brandId);
  const { data: recentActivities, isLoading: isRecentActivitiesLoading } = useRecentAiActivity(brandId);
  const { data: chartApiData, isLoading: isChartLoading } = useBestContentChartData(brandId);

  // --- Automation hooks ---
  const { data: automationStatus, isLoading: isStatusLoading } = useAutomationStatus({ brandId });
  const { toggleMutation, isTogglingFor } = useToggleAutomation();
  const automationLevel = getAutomationLevel(automationStatus);

  // --- Handlers ---
  const handleToggleBrandAll = (enable: boolean) => {
    if (!brandId) return;
    toggleMutation.mutate({
      brandId,
      userPageTokenId: null,
      enableAutoGeneration: enable,
      enableAutoPublish: enable,
      enableAutoReply: enable,
    });
  };

  const handleToggleFeature = (feature: "generation" | "publish" | "reply", newValue: boolean) => {
    if (!brandId || !automationStatus) return;
    const { totalPages, pagesWithAutoGenerationEnabled, pagesWithAutooPublishEnabled, pagesWithAutoReplyEnabled } =
      automationStatus;
    toggleMutation.mutate({
      brandId,
      userPageTokenId: null,
      enableAutoGeneration: feature === "generation" ? newValue : pagesWithAutoGenerationEnabled === totalPages,
      enableAutoPublish: feature === "publish" ? newValue : pagesWithAutooPublishEnabled === totalPages,
      enableAutoReply: feature === "reply" ? newValue : pagesWithAutoReplyEnabled === totalPages,
    });
  };

  // --- Data transformations ---
  const contentFormats = useMemo(() => {
    if (!chartApiData?.contentDailyAverages?.length) return [];
    const entries = chartApiData.contentDailyAverages;
    const types = [...new Set(entries.map((e) => e.contentType))];
    const periods = [...new Set(entries.map((e) => e.timePeriod))].sort();

    const recent7 = periods.slice(-7);
    const prev7 = periods.slice(-14, -7);

    return types.map((type, i) => {
      const avg = (days: string[]) => {
        const vals = days
          .map((d) => entries.find((e) => e.contentType === type && e.timePeriod === d)?.avgEngagementRate ?? 0)
          .map((v) => Math.round(v * 100) / 100);
        return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      };

      const recentAvg = avg(recent7);
      const prevAvg = avg(prev7);
      const change = recentAvg - prevAvg;

      return {
        key: type.toLowerCase().replace(/\s+/g, "_"),
        label: type.charAt(0).toUpperCase() + type.slice(1),
        value: `${recentAvg.toFixed(2)}%`,
        change: `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`,
        color: CONTENT_COLORS[i % CONTENT_COLORS.length],
        up: change >= 0,
      };
    });
  }, [chartApiData?.contentDailyAverages]);

  const contentChartData = useMemo(() => {
    if (!chartApiData?.contentDailyAverages?.length) return [];
    const entries = chartApiData.contentDailyAverages;
    const periods = [...new Set(entries.map((e) => e.timePeriod))].sort();
    return periods.map((period) => {
      const point: Record<string, number | string> = {
        day: new Date(period).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      };
      entries
        .filter((e) => e.timePeriod === period)
        .forEach((e) => {
          point[e.contentType.toLowerCase().replace(/\s+/g, "_")] = Math.round(e.avgEngagementRate * 100) / 100;
        });
      return point;
    });
  }, [chartApiData?.contentDailyAverages]);

  const platformCards = useMemo(() => {
    if (!chartApiData?.platformDailyAverages?.length) return [];
    const entries = chartApiData.platformDailyAverages;
    const platformNames = [...new Set(entries.map((e) => e.platform))];

    return platformNames.map((platform) => {
      const displayName = platform ? platform.charAt(0).toUpperCase() + platform.slice(1) : "Unknown";
      const sorted = entries
        .filter((e) => e.platform === platform)
        .sort((a, b) => a.timePeriod.localeCompare(b.timePeriod));

      const recent7 = sorted.slice(-7);
      const prev7 = sorted.slice(-14, -7);

      const avg = (items: typeof sorted) => {
        if (!items.length) return 0;
        return items.reduce((sum, e) => sum + Math.round(e.avgEngagementRate * 100) / 100, 0) / items.length;
      };

      const recentAvg = avg(recent7);
      const prevAvg = avg(prev7);
      const change = recentAvg - prevAvg;

      return {
        name: displayName,
        icon: PLATFORM_ICONS[displayName as string] ?? null,
        value: `${recentAvg.toFixed(2)}%`,
        change: Math.abs(change).toFixed(2),
        up: change >= 0,
        data: sorted.map((e) => ({ v: e.avgEngagementRate })),
      };
    });
  }, [chartApiData?.platformDailyAverages]);

  const todaysPlan = useMemo(() => {
    if (!brandPlans?.length) return null;
    const todayUTC = new Date().toISOString().slice(0, 10);
    return brandPlans.find((plan) => plan.targetDate.slice(0, 10) === todayUTC) ?? null;
  }, [brandPlans]);

  const connectedAccounts = useMemo(() => {
    const accounts: { name: string; icon: React.ReactNode; platform: string }[] = [];

    const hasFacebook = connectedPages?.some((token) =>
      token.connectedPages?.some((page) => page.isConnected && page.loginMethod !== "instagram"),
    );
    if (hasFacebook) {
      accounts.push({
        name: "Facebook Page",
        icon: <FacebookLogo className="w-5 h-5" />,
        platform: "facebook-instagram",
      });
    }

    const hasInstagram = connectedPages?.some((token) =>
      token.connectedPages?.some((page) => page.isConnected && page.instagramUserId),
    );
    if (hasInstagram) {
      accounts.push({
        name: "Instagram",
        icon: <InstagramLogo className="w-5 h-5" />,
        platform: "instagram",
      });
    }

    if (tikTokStatus?.isConnected) {
      accounts.push({
        name: "TikTok",
        icon: <TikTokLogo className="w-5 h-5" />,
        platform: "tiktok",
      });
    }

    return accounts;
  }, [connectedPages, tikTokStatus]);

  // Auto-generate plan when today's plan is empty
  useEffect(() => {
    if (
      !isBrandPlansLoading &&
      brandPlans !== undefined &&
      !todaysPlan &&
      brandId &&
      !hasTriggeredGenerate.current &&
      !generatePlanMutation.isPending
    ) {
      hasTriggeredGenerate.current = true;
      generatePlanMutation.mutate(brandId);
    }
  }, [isBrandPlansLoading, brandPlans, todaysPlan, brandId, generatePlanMutation]);

  const isPageLoading = !brand || isBrandPlansLoading || !brandsData;

  return {
    brand,
    brandId,
    connectedAccounts,
    todaysPlan,
    contentFormats,
    contentChartData,
    platformCards,
    upcomingActivities,
    refetchUpcoming,
    recentActivities,
    isRecentActivitiesLoading,
    automationStatus,
    automationLevel,
    isStatusLoading,
    isTogglingFor,
    isChartLoading,
    handleToggleBrandAll,
    handleToggleFeature,
    brandsData,
    isPageLoading,
  };
}
