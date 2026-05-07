"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartTooltip } from "@/features/brand-analytics/components/ui/chart-tooltip";
import type { ContentStats } from "@/features/brand-analytics/types/brand-analytics.types";
import { parseBackendTimestamp } from "@/utils/date";

interface ContentStatsSectionProps {
  contentStats: ContentStats;
}

// Colors aligned to stat card gradients for visual consistency
const PIPELINE_ITEMS = [
  { key: "Generated", color: "#7B6DB5" },
  { key: "Published", color: "#4DB89A" },
  { key: "Scheduled", color: "#5BA8C8" },
  { key: "Drafts", color: "#E8A87C" },
  { key: "Failed", color: "#D96B7A" },
] as const;

const TYPE_ITEMS = [
  { key: "Images", color: "#7B6DB5" },
  { key: "Videos", color: "#D96B7A" },
  { key: "Text", color: "#5BA8C8" },
] as const;

const BAR_COLORS = { generated: "#7B6DB5", published: "#4DB89A" };

interface PieLabelProps {
  cx?: number;
  cy?: number;
  midAngle?: number;
  innerRadius?: number;
  outerRadius?: number;
  value?: number;
}

function PieLabel({ cx = 0, cy = 0, midAngle = 0, innerRadius = 0, outerRadius = 0, value }: PieLabelProps) {
  if (!value) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {value}
    </text>
  );
}

function ChartLegend({
  items,
  values,
}: {
  items: ReadonlyArray<{ key: string; color: string }>;
  values: Record<string, number>;
}) {
  return (
    <div className="space-y-2.5 shrink-0 min-w-[120px]">
      {items.map((item) => (
        <div key={item.key} className="flex items-center gap-2.5 text-xs">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0 ring-1 ring-border/30"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-muted-foreground">{item.key}</span>
          <span className="font-semibold tabular-nums ml-auto">{values[item.key] ?? 0}</span>
        </div>
      ))}
    </div>
  );
}

export function ContentStatsSection({ contentStats }: ContentStatsSectionProps) {
  const chartData = useMemo(() => {
    const dateMap = new Map<string, { date: string; generated: number; published: number }>();

    contentStats.generatedTrend.forEach((point) => {
      const dateKey = parseBackendTimestamp(point.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const existing = dateMap.get(dateKey) || {
        date: dateKey,
        generated: 0,
        published: 0,
      };
      existing.generated += point.value;
      dateMap.set(dateKey, existing);
    });

    contentStats.publishedTrend.forEach((point) => {
      const dateKey = parseBackendTimestamp(point.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const existing = dateMap.get(dateKey) || {
        date: dateKey,
        generated: 0,
        published: 0,
      };
      existing.published += point.value;
      dateMap.set(dateKey, existing);
    });

    return Array.from(dateMap.values());
  }, [contentStats.generatedTrend, contentStats.publishedTrend]);

  const pipelineData = useMemo(
    () =>
      [
        { name: "Generated", value: contentStats.totalGenerated },
        { name: "Published", value: contentStats.totalPublished },
        { name: "Scheduled", value: contentStats.totalScheduled },
        { name: "Drafts", value: contentStats.totalDraft },
        { name: "Failed", value: contentStats.totalFailed },
      ].filter((d) => d.value > 0),
    [contentStats],
  );

  const pipelineValues: Record<string, number> = {
    Generated: contentStats.totalGenerated,
    Published: contentStats.totalPublished,
    Scheduled: contentStats.totalScheduled,
    Drafts: contentStats.totalDraft,
    Failed: contentStats.totalFailed,
  };

  const typeData = useMemo(
    () =>
      [
        { name: "Images", value: contentStats.imagesGenerated },
        { name: "Videos", value: contentStats.videosGenerated },
        { name: "Text", value: contentStats.textOnlyGenerated },
      ].filter((d) => d.value > 0),
    [contentStats],
  );

  const typeValues: Record<string, number> = {
    Images: contentStats.imagesGenerated,
    Videos: contentStats.videosGenerated,
    Text: contentStats.textOnlyGenerated,
  };

  const pipelineColorMap = Object.fromEntries(PIPELINE_ITEMS.map((i) => [i.key, i.color]));
  const typeColorMap = Object.fromEntries(TYPE_ITEMS.map((i) => [i.key, i.color]));

  return (
    <div className="space-y-4" data-testid="content-stats-section">
      {/* Pie charts side by side */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Pipeline breakdown */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Content Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            {pipelineData.length > 0 ? (
              <div className="flex items-center justify-center gap-4 max-w-md mx-auto xl:mx-0 xl:max-w-none">
                <div className="h-52 flex-1 max-w-[220px] xl:max-w-none">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pipelineData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={85}
                        paddingAngle={2}
                        dataKey="value"
                        label={PieLabel}
                        labelLine={false}
                        stroke="var(--background)"
                        strokeWidth={2}
                      >
                        {pipelineData.map((entry) => (
                          <Cell key={entry.name} fill={pipelineColorMap[entry.name]} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ChartLegend items={PIPELINE_ITEMS} values={pipelineValues} />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-8 text-center">No content data</p>
            )}
          </CardContent>
        </Card>

        {/* Content type breakdown */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">By Content Type</CardTitle>
          </CardHeader>
          <CardContent>
            {typeData.length > 0 ? (
              <div className="flex items-center justify-center gap-4 max-w-md mx-auto xl:mx-0 xl:max-w-none">
                <div className="h-52 flex-1 max-w-[220px] xl:max-w-none">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={typeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={85}
                        paddingAngle={2}
                        dataKey="value"
                        label={PieLabel}
                        labelLine={false}
                        stroke="var(--background)"
                        strokeWidth={2}
                      >
                        {typeData.map((entry) => (
                          <Cell key={entry.name} fill={typeColorMap[entry.name]} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ChartLegend items={TYPE_ITEMS} values={typeValues} />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-8 text-center">No content data</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity Chart - full width */}
      {chartData.length > 0 && (
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Content Activity</CardTitle>
              <div className="flex items-center gap-4">
                {Object.entries(BAR_COLORS).map(([key, color]) => (
                  <div key={key} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-sm ring-1 ring-border/30" style={{ backgroundColor: color }} />
                    <span className="capitalize">{key}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={4} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{
                      fontSize: 11,
                      fill: "var(--muted-foreground)",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fontSize: 11,
                      fill: "var(--muted-foreground)",
                    }}
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    width={30}
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{
                      fill: "var(--muted)",
                      opacity: 0.2,
                    }}
                  />
                  <Bar
                    dataKey="generated"
                    name="Generated"
                    fill={BAR_COLORS.generated}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="published"
                    name="Published"
                    fill={BAR_COLORS.published}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
