"use client";

import { motion } from "motion/react";
import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TOOLTIP_CONTENT_STYLE } from "@/features/brand-analytics/components/ui/chart-tooltip";
import type { PlatformAnalytics, TrendPoint } from "@/features/brand-analytics/types/brand-analytics.types";
import { parseBackendTimestamp } from "@/utils/date";

interface TrendChartsSectionProps {
  platforms: PlatformAnalytics[];
}

function aggregateTrend(platforms: PlatformAnalytics[], getTrend: (p: PlatformAnalytics) => TrendPoint[], key: string) {
  const dateMap = new Map<string, number>();
  for (const p of platforms) {
    for (const point of getTrend(p)) {
      const dateKey = parseBackendTimestamp(point.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      dateMap.set(dateKey, (dateMap.get(dateKey) || 0) + point.value);
    }
  }
  return Array.from(dateMap.entries()).map(([date, value]) => ({ date, [key]: value }));
}

export function TrendChartsSection({ platforms }: TrendChartsSectionProps) {
  const engagementData = useMemo(() => aggregateTrend(platforms, (p) => p.engagementTrend, "engagement"), [platforms]);
  const reachData = useMemo(() => aggregateTrend(platforms, (p) => p.reachTrend, "reach"), [platforms]);
  const followerData = useMemo(() => aggregateTrend(platforms, (p) => p.followerTrend, "followers"), [platforms]);

  const charts = [
    { title: "Engagement Over Time", data: engagementData, dataKey: "engagement", color: "#5B8DEF" },
    { title: "Reach Over Time", data: reachData, dataKey: "reach", color: "#3b82f6" },
    { title: "Follower Growth", data: followerData, dataKey: "followers", color: "#22c55e" },
  ].filter((c) => c.data.length > 0);

  if (charts.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4" data-testid="trend-charts-section">
      {charts.map((chart, i) => (
        <motion.div
          key={chart.dataKey}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.1 }}
        >
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">{chart.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chart.data}>
                    <defs>
                      <linearGradient id={`gradient-${chart.dataKey}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chart.color} stopOpacity={0.15} />
                        <stop offset="100%" stopColor={chart.color} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      width={30}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_CONTENT_STYLE}
                      cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }}
                    />
                    <Area
                      type="monotone"
                      dataKey={chart.dataKey}
                      stroke={chart.color}
                      fill={`url(#gradient-${chart.dataKey})`}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
