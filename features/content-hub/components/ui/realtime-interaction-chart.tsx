"use client";

import { useTheme } from "next-themes";
import { useState } from "react";
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";
import DashedGuideRings from "@/assets/icons/content-hub-icons/dashed-guide-rings";
import { useContentHubAnalyticsHistory } from "@/features/content-hub/hooks/use-content-hub-analytics";
import { HistoryType, PlatformType } from "@/features/content-hub/types/content-hub-analytics.types";
import { RealtimeInteractionChartSkeleton } from "./realtime-interaction-chart-skeleton";

interface RealtimeInteractionChartProps {
  analyticsId: number;
  platformType: PlatformType;
  historyType: HistoryType;
}

type MetricType = "reactions" | "comments" | "shares";

const COLORS_LIGHT = ["#3C4254", "#545D76", "#707996"];
const COLORS_DARK = ["#F5F8FF", "#AFB7CD", "#8E97B3"];

export function RealtimeInteractionChart({ analyticsId, platformType, historyType }: RealtimeInteractionChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<MetricType>("reactions");
  // Fetch history data using the history API
  const { history, isLoading } = useContentHubAnalyticsHistory(analyticsId, {
    platformType,
    historyType,
  });

  const { theme } = useTheme();
  const COLORS = theme === "dark" ? COLORS_DARK : COLORS_LIGHT;

  // Find the latest entry by createdAt for display
  const latestEntry =
    history.length > 0
      ? history.reduce((latest, h) => (new Date(h.createdAt ?? 0) > new Date(latest.createdAt ?? 0) ? h : latest))
      : null;

  // Latest values for display
  const latestReactions = latestEntry ? (latestEntry.totalReactions ?? latestEntry.likeCount ?? 0) : 0;
  const latestComments = latestEntry?.commentCount ?? 0;
  const latestShares = latestEntry?.shareCount ?? 0;
  const latestTotalInteractions = latestReactions + latestComments + latestShares;

  // Cumulate all data points from history for percentage calculation
  const cumulatedReactions = history.reduce((sum, h) => sum + (h.totalReactions ?? h.likeCount ?? 0), 0);
  const cumulatedComments = history.reduce((sum, h) => sum + (h.commentCount ?? 0), 0);
  const cumulatedShares = history.reduce((sum, h) => sum + (h.shareCount ?? 0), 0);
  const cumulatedTotal = cumulatedReactions + cumulatedComments + cumulatedShares;

  // Calculate percentage based on selected metric
  const getPercentage = (metric: MetricType) => {
    if (cumulatedTotal === 0) return 0;
    switch (metric) {
      case "reactions":
        return Math.round((cumulatedReactions / cumulatedTotal) * 100);
      case "comments":
        return Math.round((cumulatedComments / cumulatedTotal) * 100);
      case "shares":
        return Math.round((cumulatedShares / cumulatedTotal) * 100);
    }
  };

  const percentage = getPercentage(selectedMetric);

  const metricLabels: Record<MetricType, string> = {
    reactions: "Reactions",
    comments: "Comments",
    shares: "Shares",
  };

  if (isLoading) return <RealtimeInteractionChartSkeleton />;

  return (
    <div className="rounded-xl bg-white/50 dark:bg-white/5 p-4 ">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-medium">Realtime Interaction</h3>
        <p className="text-xs text-muted-foreground mt-1">Data may take a few minutes to reflect in our system</p>
      </div>

      <div className="flex items-center justify-between">
        {/* Left side - Stats */}
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Total Interaction</p>
            <p className="text-4xl font-semibold">{latestTotalInteractions}</p>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => setSelectedMetric("reactions")}
              className={`flex items-center gap-3 w-full text-left rounded-lg p-2 -ml-1 transition-colors cursor-pointer ${
                selectedMetric === "reactions" ? "bg-primary/10" : "hover:bg-primary/5"
              }`}
            >
              <span className="w-5 h-5 rounded-sm" style={{ backgroundColor: COLORS[0] }} />
              <span className="text-sm text-muted-foreground w-24">Reactions</span>
              <span className="text-sm font-medium">{latestReactions}</span>
            </button>
            <button
              onClick={() => setSelectedMetric("comments")}
              className={`flex items-center gap-3 w-full text-left rounded-lg p-2 -ml-1 transition-colors cursor-pointer ${
                selectedMetric === "comments" ? "bg-primary/10" : "hover:bg-primary/5"
              }`}
            >
              <span className="w-5 h-5 rounded-sm" style={{ backgroundColor: COLORS[1] }} />
              <span className="text-sm text-muted-foreground w-24">Comments</span>
              <span className="text-sm font-medium">{latestComments}</span>
            </button>
            <button
              onClick={() => setSelectedMetric("shares")}
              className={`flex items-center gap-3 w-full text-left rounded-lg p-2 -ml-1 transition-colors cursor-pointer ${
                selectedMetric === "shares" ? "bg-primary/10" : "hover:bg-primary/5"
              }`}
            >
              <span className="w-5 h-5 rounded-sm" style={{ backgroundColor: COLORS[2] }} />
              <span className="text-sm text-muted-foreground w-24">Shares</span>
              <span className="text-sm font-medium">{latestShares}</span>
            </button>
          </div>
        </div>

        {/* Right side - Radial Bar Chart */}
        <div className="relative w-[180px] h-[180px]">
          <DashedGuideRings className="absolute inset-0 w-full h-full pointer-events-none text-muted-foreground" />
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="50%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              data={
                cumulatedTotal > 0
                  ? [
                      {
                        name: "Shares",
                        value: (cumulatedShares / cumulatedTotal) * 100,
                        fill: COLORS[2],
                      },
                      {
                        name: "Comments",
                        value: (cumulatedComments / cumulatedTotal) * 100,
                        fill: COLORS[1],
                      },
                      {
                        name: "Reactions",
                        value: (cumulatedReactions / cumulatedTotal) * 100,
                        fill: COLORS[0],
                      },
                    ]
                  : [
                      { name: "Shares", value: 0, fill: COLORS[2] },
                      { name: "Comments", value: 0, fill: COLORS[1] },
                      { name: "Reactions", value: 0, fill: COLORS[0] },
                    ]
              }
            >
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar background={{ fill: "transparent" }} dataKey="value" cornerRadius={10} maxBarSize={10} />
            </RadialBarChart>
          </ResponsiveContainer>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span key={selectedMetric} className="text-2xl font-bold animate-in fade-in zoom-in-95 duration-200">
              {percentage}%
            </span>
            <span
              key={`label-${selectedMetric}`}
              className="text-xs text-muted-foreground animate-in fade-in slide-in-from-bottom-1 duration-200"
            >
              {metricLabels[selectedMetric]}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
