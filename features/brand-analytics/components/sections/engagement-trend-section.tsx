"use client";

import { ArrowDownRight, ArrowRight, ArrowUpRight, Calendar } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InfoPopover } from "@/features/brand-analytics/components/ui/info-popover";
import { MetricChangeBadge } from "@/features/brand-analytics/components/ui/metric-change-badge";
import type { AnalyticsPeriod, EngagementTrend } from "@/features/brand-analytics/types/brand-analytics.types";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";

const VERDICT_CONFIG = {
  rising: {
    label: "Rising",
    icon: ArrowUpRight,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  declining: {
    label: "Declining",
    icon: ArrowDownRight,
    color: "text-red-500",
    bg: "bg-red-500/10 border-red-500/20",
  },
  stable: {
    label: "Stable",
    icon: ArrowRight,
    color: "text-muted-foreground",
    bg: "bg-muted border-border/50",
  },
  insufficient_data: {
    label: "Not Enough Data",
    icon: ArrowRight,
    color: "text-muted-foreground",
    bg: "bg-muted border-border/50",
  },
};

const PERIOD_LABELS: Record<AnalyticsPeriod, string> = {
  "7d": "prev 7 days",
  "30d": "prev 30 days",
  "90d": "prev 90 days",
  "12m": "prev 12 months",
  all: "all time",
};

const METRIC_DESCRIPTIONS: Record<string, string> = {
  Likes: "Total likes received across all platforms in the selected period",
  Comments: "Total comments received across all platforms in the selected period",
  Engagement: "Total interactions (likes + comments + shares) in the selected period",
  Posts: "Total posts published in the selected period",
  Reach: "Total unique accounts that saw your content (when available)",
};

const METRIC_ACCENT: Record<string, string> = {
  Likes: "border-l-rose-500",
  Comments: "border-l-sky-500",
  Engagement: "border-l-emerald-500",
  Posts: "border-l-orange-500",
  Reach: "border-l-violet-500",
};

function formatDate(dateStr: string) {
  const d = parseBackendTimestamp(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

interface EngagementTrendSectionProps {
  engagementTrend: EngagementTrend;
  selectedPeriod: AnalyticsPeriod;
}

export function EngagementTrendSection({ engagementTrend, selectedPeriod }: EngagementTrendSectionProps) {
  const verdict = VERDICT_CONFIG[engagementTrend.verdict];
  const VerdictIcon = verdict.icon;
  const comparisonLabel = PERIOD_LABELS[selectedPeriod];

  const metrics = [
    {
      label: "Likes",
      change: engagementTrend.likesChangePercent,
      current: engagementTrend.currentPeriod.totalLikes,
      previous: engagementTrend.previousPeriod.totalLikes,
    },
    {
      label: "Comments",
      change: engagementTrend.commentsChangePercent,
      current: engagementTrend.currentPeriod.totalComments,
      previous: engagementTrend.previousPeriod.totalComments,
    },
    {
      label: "Engagement",
      change: engagementTrend.engagementChangePercent,
      current: engagementTrend.currentPeriod.totalEngagement,
      previous: engagementTrend.previousPeriod.totalEngagement,
    },
    ...(engagementTrend.reachChangePercent !== null
      ? [
          {
            label: "Reach",
            change: engagementTrend.reachChangePercent,
            current: engagementTrend.currentPeriod.totalReach ?? 0,
            previous: engagementTrend.previousPeriod.totalReach ?? 0,
          },
        ]
      : []),
    {
      label: "Posts",
      change: engagementTrend.postFrequencyChangePercent,
      current: engagementTrend.currentPeriod.totalPosts,
      previous: engagementTrend.previousPeriod.totalPosts,
    },
  ];

  return (
    <Card className="border-border/50" data-testid="engagement-trend-section">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-semibold">Engagement Trend</CardTitle>
            <InfoPopover
              description="Compares your engagement metrics between the current and previous period to identify trends."
              side="bottom"
              align="start"
            />
          </div>
          <div
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
              verdict.bg,
              verdict.color,
            )}
          >
            <VerdictIcon className="h-3.5 w-3.5" />
            {verdict.label}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {engagementTrend.summary && (
          <p className="text-sm text-muted-foreground leading-relaxed">{engagementTrend.summary}</p>
        )}

        {/* Metrics grid */}
        <div className="grid grid-cols-2 gap-3">
          {metrics.map((metric, i) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className={cn(
                "rounded-lg bg-muted/50 dark:bg-white/[0.03] border border-border/50 border-l-[3px] p-3",
                METRIC_ACCENT[metric.label] ?? "border-l-muted-foreground",
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <p className="text-[11px] text-muted-foreground font-medium">{metric.label}</p>
                <InfoPopover
                  description={METRIC_DESCRIPTIONS[metric.label] ?? ""}
                  side="bottom"
                  align="end"
                  iconClassName="h-3 w-3"
                />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold tabular-nums">{metric.current}</span>
                <MetricChangeBadge value={metric.change} />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                vs {comparisonLabel}: {metric.previous}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Best & Worst Day */}
        {engagementTrend.bestDay && engagementTrend.worstDay && (
          <div className="pt-3 border-t border-border/30">
            <div className="flex items-center gap-1.5 mb-2.5">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Peak & Low Days</p>
              <InfoPopover
                description="The day with the highest and lowest total engagement (likes + comments + shares) in the current period."
                side="bottom"
                align="start"
                iconClassName="h-3 w-3"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center">
                  <Calendar className="h-3 w-3 text-emerald-500" />
                </div>
                <span className="text-muted-foreground">Best day:</span>
                <span className="font-medium">{formatDate(engagementTrend.bestDay.date)}</span>
                <span className="text-muted-foreground text-xs">({engagementTrend.bestDay.value} engagements)</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-6 h-6 rounded-full bg-red-500/10 flex items-center justify-center">
                  <Calendar className="h-3 w-3 text-red-500" />
                </div>
                <span className="text-muted-foreground">Lowest day:</span>
                <span className="font-medium">{formatDate(engagementTrend.worstDay.date)}</span>
                <span className="text-muted-foreground text-xs">({engagementTrend.worstDay.value} engagements)</span>
              </div>
            </div>
          </div>
        )}

        {/* Platform Trends */}
        {engagementTrend.platformTrends.length > 0 && (
          <div className="pt-3 border-t border-border/30">
            <div className="flex items-center gap-1.5 mb-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Engagement by Platform
              </p>
              <InfoPopover
                description={`Engagement change per connected platform page, comparing current period vs ${comparisonLabel}.`}
                side="bottom"
                align="start"
                iconClassName="h-3 w-3"
              />
            </div>
            <div className="divide-y divide-border/30">
              {engagementTrend.platformTrends.map((pt) => (
                <div key={`${pt.platform}-${pt.pageName}`} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium capitalize">{pt.platform}</span>
                    <span className="text-xs text-muted-foreground">{pt.pageName}</span>
                  </div>
                  <MetricChangeBadge value={pt.engagementChangePercent} />
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
