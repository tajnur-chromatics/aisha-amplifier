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
import { PlatformCount } from "@/features/admin-dashboard-new/types/admin-dashboard-types";
import { useTheme } from "next-themes";

// Presentation-specific interfaces
interface PublishingMetrics {
  publishedCount: number;
  publishingSuccessRate: number;
  failedCount: number;
  unpublishedCount: number;
}

interface PublishingOverviewData {
  name: string;
  value: number;
  fill: string;
}

interface PublishingErrorsData {
  errorsByPlatform: PlatformCount[];
  totalErrorEntries: number;
  hasErrors: boolean;
}

export interface PublishedContentPresentationProps {
  // Loading state
  isLoading: boolean;

  // Metrics
  publishingMetrics: PublishingMetrics;

  // Chart data
  publishingOverviewData: PublishingOverviewData[];
  popularPlatforms: PlatformCount[];
  publishingErrorsData: PublishingErrorsData;

  // Time selection
  selectedDays: number;
  onDaysChange: (days: number) => void;
  onRefresh: () => void;

  // Theme
  isDark: boolean;
}
const COLORS_LIGHT = ["#3C4254", "#545D76", "#707996"];
const COLORS_DARK = ["#F5F8FF", "#AFB7CD", "#8E97B3"];

export function PublishedContentPresentation({
  isLoading,
  publishingMetrics,
  publishingOverviewData,
  popularPlatforms,
  publishingErrorsData,
  selectedDays,
  onDaysChange,
  onRefresh,
  isDark,
}: PublishedContentPresentationProps) {
  const { theme } = useTheme();
  const COLORS = theme === "dark" ? COLORS_DARK : COLORS_LIGHT;
  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8 overflow-hidden">
      <AdminDashboardHeader
        title="Published Contents Stats"
        selectedDays={selectedDays}
        onDaysChange={onDaysChange}
        onRefresh={onRefresh}
        showBadge={true}
        isLoading={isLoading}
      />

      {/* Publishing Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Published Count
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {publishingMetrics.publishedCount}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Publishing Success Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {publishingMetrics.publishingSuccessRate}%
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {publishingMetrics.failedCount}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Unpublished</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {publishingMetrics.unpublishedCount}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${
          publishingErrorsData.hasErrors ? 3 : 2
        } gap-5`}
      >
        {/* Publishing Overview */}
        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle>Publishing Status Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={(publishingOverviewData as Record<string, any>[]) || []}
                  cx="50%"
                  cy="45%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {publishingOverviewData.map((entry, index) => (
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
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value, entry) =>
                    `${value}: ${entry.payload?.value}`
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Popular Publishing Platforms */}
        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle>Popular Publishing Platforms</CardTitle>
            <CardDescription>Top platforms by usage</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={popularPlatforms}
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
                  fill="#00C49F"
                  name="Usage Count"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Publishing Errors by Platform */}
        {publishingErrorsData.hasErrors && (
          <Card className="bg-card rounded-xl">
            <CardHeader>
              <CardTitle>Publishing Errors by Platform</CardTitle>
              <CardDescription>
                Total errors: {publishingErrorsData.totalErrorEntries}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={publishingErrorsData.errorsByPlatform}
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
                    fill="#FF8042"
                    name="Errors"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
