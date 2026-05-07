/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { AdminDashboardHeader } from "@/features/admin-dashboard-new/components/ui/admin-dashboard-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Film, Image as ImageIcon, Layers, Newspaper } from "lucide-react";
import {
  TypeCount,
  FailureReason,
  ContentSummaryGenerated,
  ContentSummaryPlatform,
  ContentSummaryType,
} from "@/features/admin-dashboard-new/types/admin-dashboard-types";
import { useTheme } from "next-themes";

const COLORS = ["#3C4254", "#545D76", "#707996"];

// Presentation-specific interfaces
interface ContentMetrics {
  totalGenerations: number;
  totalPosts: number;
  postsCompleted: number;
  postsFailed: number;
  postsFailedHighlight: boolean;
  totalImages: number;
  imagesCompleted: number;
  imagesFailed: number;
  imagesFailedHighlight: boolean;
  totalReels: number;
  reelsCompleted: number;
  reelsFailed: number;
  reelsFailedHighlight: boolean;
}

interface GenerationPerformance {
  successRate: string | number;
  totalCompleted: number;
  totalGenerations: number;
  syncGenerationTimeSeconds: string;
  syncGenerationWidthPercent: number;
  asyncGenerationTimeSeconds: string;
  asyncGenerationWidthPercent: number;
}

interface ContentDistribution {
  typeCounts: TypeCount[];
  mostGeneratedContentType: string;
}

interface ContentSummaryData {
  generated: ContentSummaryGenerated;
  platform: ContentSummaryPlatform;
  type: ContentSummaryType;
}

export interface ContentInsightsPresentationProps {
  // Loading state
  isLoading: boolean;

  // Metrics
  contentMetrics: ContentMetrics;
  generationPerformance: GenerationPerformance;
  contentDistribution: ContentDistribution;
  failureReasons: FailureReason[];
  hasFailureReasons: boolean;
  contentSummary: ContentSummaryData;

  // Time selection
  selectedDays: number;
  onDaysChange: (days: number) => void;
  onRefresh: () => void;

  // Theme
  isDark: boolean;
}
const COLORS_LIGHT = ["#3C4254", "#545D76", "#707996"];
const COLORS_DARK = ["#F5F8FF", "#AFB7CD", "#8E97B3"];
export function ContentInsightsPresentation({
  isLoading,
  contentMetrics,
  generationPerformance,
  contentDistribution,
  failureReasons,
  hasFailureReasons,
  contentSummary,
  selectedDays,
  onDaysChange,
  onRefresh,
  isDark,
}: ContentInsightsPresentationProps) {
  const { theme } = useTheme();
    const COLORS = theme === "dark" ? COLORS_DARK : COLORS_LIGHT;
  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8 overflow-hidden">
      <AdminDashboardHeader
        title="Content Insights"
        selectedDays={selectedDays}
        onDaysChange={onDaysChange}
        onRefresh={onRefresh}
        showBadge={true}
        isLoading={isLoading}
      />

      {/* Content Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Generations
            </CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contentMetrics.totalGenerations}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Posts</CardTitle>
            <Newspaper className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contentMetrics.totalPosts}
            </div>
            <p className="text-xs text-muted-foreground">
              {contentMetrics.postsCompleted} completed,{" "}
              <span
                className={
                  contentMetrics.postsFailedHighlight ? "text-red-500" : ""
                }
              >
                {contentMetrics.postsFailed} failed
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Images</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contentMetrics.totalImages}
            </div>
            <p className="text-xs text-muted-foreground">
              {contentMetrics.imagesCompleted} completed,{" "}
              <span
                className={
                  contentMetrics.imagesFailedHighlight ? "text-red-500" : ""
                }
              >
                {contentMetrics.imagesFailed} failed
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reels</CardTitle>
            <Film className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contentMetrics.totalReels}
            </div>
            <p className="text-xs text-muted-foreground">
              {contentMetrics.reelsCompleted} completed,{" "}
              <span
                className={
                  contentMetrics.reelsFailedHighlight ? "text-red-500" : ""
                }
              >
                {contentMetrics.reelsFailed} failed
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Generation Performance */}
      <div>
        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle>Generation Performance</CardTitle>
            <CardDescription>Average generation times</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pb-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center gap-5">
                <h1 className="text-xl font-medium mb-2">Success Rate</h1>
                <div className="flex flex-col justify-center">
                  <h1 className="text-3xl md:text-5xl font-bold text-green-600">
                    {generationPerformance.successRate}%
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {generationPerformance.totalCompleted} /{" "}
                    {generationPerformance.totalGenerations} completed
                  </p>
                </div>
              </div>
              <div className="space-y-5">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Sync Generation</span>
                  <span className="text-sm font-bold">
                    {generationPerformance.syncGenerationTimeSeconds}s
                  </span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{
                      width: `${generationPerformance.syncGenerationWidthPercent}%`,
                    }}
                  />
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Async Generation</span>
                  <span className="text-sm font-bold">
                    {generationPerformance.asyncGenerationTimeSeconds}s
                  </span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{
                      width: `${generationPerformance.asyncGenerationWidthPercent}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Type Distribution and Failure Reasons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle>Content Type Distribution</CardTitle>
            <CardDescription>
              Most generated: {contentDistribution.mostGeneratedContentType}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={
                    (contentDistribution.typeCounts as Record<string, any>[]) ||
                    []
                  }
                  cx="50%"
                  cy="45%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                  nameKey="type"
                >
                  {contentDistribution.typeCounts.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#1f2937" : "#ffffff",
                    border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  itemStyle={{
                    color: isDark ? "whitesmoke" : "black",
                    fontSize: "0.875rem",
                  }}
                  formatter={(value, name, props) => [
                    value,
                    props.payload.type,
                  ]}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value, entry) => {
                    const payload = entry?.payload as {
                      type?: string;
                      count?: number;
                    };
                    return `${payload?.type ?? value}: ${payload?.count ?? 0}`;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Failure Reasons */}
        {hasFailureReasons && (
          <Card className="bg-card rounded-xl">
            <CardHeader>
              <CardTitle>Failure Reasons</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={failureReasons}
                  margin={{ top: 15, right: 10, left: -30, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis
                    dataKey="reason"
                    tick={{
                      fontSize: 14,
                      fill: isDark ? "#9ca3af" : "#6b7280",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fontSize: 14,
                      fill: isDark ? "#9ca3af" : "#6b7280",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "transparent" }}
                    contentStyle={{
                      backgroundColor: isDark ? "#1f2937" : "#ffffff",
                      border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                      borderRadius: "8px",
                      fontSize: "14px",
                    }}
                    labelStyle={{
                      color: isDark ? "whitesmoke" : "black",
                      fontWeight: 600,
                    }}
                  />
                  <Bar
                    maxBarSize={50}
                    dataKey="count"
                    fill="#FF8042"
                    name="Failures"
                    activeBar={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Content Summary - Platform and Status Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Total Generated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contentSummary.generated.total}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Published</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {contentSummary.generated.published}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {contentSummary.generated.scheduled}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {contentSummary.generated.cancelled}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Platform Breakdown Charts */}
      {contentSummary.platform.generatedByPlatform.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card className="bg-card rounded-xl">
            <CardHeader>
              <CardTitle>Generated by Platform</CardTitle>
              <CardDescription>Content generation by platform</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={contentSummary.platform.generatedByPlatform}
                  margin={{ top: 15, right: 10, left: -30, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    cursor={{ fill: "transparent" }}
                    contentStyle={{
                      backgroundColor: isDark ? "#1f2937" : "#ffffff",
                      border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                      borderRadius: "8px",
                      fontSize: "14px",
                    }}
                    labelStyle={{
                      color: isDark ? "whitesmoke" : "black",
                      fontWeight: 600,
                    }}
                  />
                  <Bar
                    maxBarSize={70}
                    dataKey="count"
                    fill="#8884d8"
                    name="Generated"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-card rounded-xl">
            <CardHeader>
              <CardTitle>Publish Rate by Platform</CardTitle>
              <CardDescription>Success rate per platform</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={contentSummary.platform.publishRateByPlatform}
                  margin={{ top: 15, right: 10, left: -30, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip
                    cursor={{ fill: "transparent" }}
                    contentStyle={{
                      backgroundColor: isDark ? "#1f2937" : "#ffffff",
                      border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                      borderRadius: "8px",
                      fontSize: "14px",
                    }}
                    labelStyle={{
                      color: isDark ? "whitesmoke" : "black",
                      fontWeight: 600,
                    }}
                    formatter={(value) => [`${(value ?? 0) as number}%`, "Rate"]}
                  />
                  <Bar
                    maxBarSize={70}
                    dataKey="ratePercent"
                    fill="#00C49F"
                    name="Publish Rate"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
