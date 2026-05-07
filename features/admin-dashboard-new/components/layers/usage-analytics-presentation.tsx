import React from "react";
import { parseBackendTimestamp } from "@/utils/date";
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
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import {
  DailyCount,
  WeeklyCount,
  MonthlyCount,
  HourlyCount,
} from "@/features/admin-dashboard-new/types/admin-dashboard-types";

// Presentation-specific interfaces
interface UsageMetrics {
  totalConversations: number;
  totalMessages: number;
  avgMessagesPerConversation: number | null;
  completionRate: number;
  abandonmentRate: number;
}

interface PeakUsageData {
  adjustedData: HourlyCount[];
  showLocalTime: boolean;
  onToggleTimeZone: () => void;
}

export interface UsageAnalyticsPresentationProps {
  // Loading state
  isLoading: boolean;

  // Metrics
  usageMetrics: UsageMetrics;

  // Chart data
  dailyConversationCounts: DailyCount[];
  weeklyConversationCounts: WeeklyCount[];
  monthlyConversationCounts: MonthlyCount[];
  peakUsageData: PeakUsageData;

  // Time selection
  selectedDays: number;
  onDaysChange: (days: number) => void;
  onRefresh: () => void;

  // Theme
  isDark: boolean;
}

export function UsageAnalyticsPresentation({
  isLoading,
  usageMetrics,
  dailyConversationCounts,
  weeklyConversationCounts,
  monthlyConversationCounts,
  peakUsageData,
  selectedDays,
  onDaysChange,
  onRefresh,
  isDark,
}: UsageAnalyticsPresentationProps) {
  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8 overflow-hidden">
      <AdminDashboardHeader
        title="Usage Analytics"
        selectedDays={selectedDays}
        onDaysChange={onDaysChange}
        onRefresh={onRefresh}
        showBadge={true}
        isLoading={isLoading}
      />

      {/* Usage Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Total Conversations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {usageMetrics.totalConversations}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Total Messages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {usageMetrics.totalMessages}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Avg Messages/Conv
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {usageMetrics.avgMessagesPerConversation ?? "N/A"}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Completion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {usageMetrics.completionRate}%
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Abandonment Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {usageMetrics.abandonmentRate}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Conversations Chart */}
      <Card className="rounded-xl bg-card">
        <CardHeader>
          <CardTitle>Daily Conversation Counts</CardTitle>
          <CardDescription>
            Conversations per day over the last {selectedDays} days
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={dailyConversationCounts}
              margin={{ top: 15, right: 10, left: -30, bottom: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? "#374151" : "#e5e7eb"}
              />
              <XAxis
                dataKey="dateUtc"
                tickFormatter={(value) => parseBackendTimestamp(value).toLocaleDateString()}
              />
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
                labelFormatter={(value) => parseBackendTimestamp(value).toLocaleDateString()}
              />
              <Bar dataKey="count" fill="#8884d8" name="Conversations" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Peak Usage Hours Chart */}
      <Card className="rounded-xl bg-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>
              Peak Usage Hours{" "}
              {peakUsageData.showLocalTime ? "(Local Time)" : "(UTC)"}
            </CardTitle>
            <CardDescription>Conversation distribution by hour</CardDescription>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={peakUsageData.onToggleTimeZone}
          >
            {peakUsageData.showLocalTime ? "Show UTC" : "Show Local Time"}
          </Button>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={peakUsageData.adjustedData}
              margin={{ top: 15, right: 10, left: -30, bottom: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? "#374151" : "#e5e7eb"}
              />
              <XAxis
                dataKey="hourUtc"
                label={{
                  value: "Hour",
                  position: "insideBottom",
                  offset: -10,
                }}
              />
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
                labelFormatter={(value) => `Hour: ${value}`}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#82ca9d"
                name="Conversations"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Weekly and Monthly Trends */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Weekly Trends */}
        <Card className="md:col-span-2 bg-card">
          <CardHeader>
            <CardTitle>Weekly Conversation Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={weeklyConversationCounts}
                margin={{ top: 15, right: 10, left: -30, bottom: 20 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? "#374151" : "#e5e7eb"}
                />
                <XAxis
                  dataKey="weekNumber"
                  label={{
                    value: "Week Number",
                    position: "insideBottom",
                    offset: -5,
                  }}
                />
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
                  labelFormatter={(value) => `Week No: ${value}`}
                />
                <Bar
                  maxBarSize={70}
                  dataKey="count"
                  fill="#00C49F"
                  name="Conversations"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Conversation Trends */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Monthly Conversation Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={monthlyConversationCounts}
                margin={{ top: 15, right: 10, left: -30, bottom: 20 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? "#374151" : "#e5e7eb"}
                />
                <XAxis
                  dataKey="month"
                  label={{
                    value: "Month",
                    position: "insideBottom",
                    offset: -5,
                  }}
                />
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
                  itemStyle={{
                    color: isDark ? "#756ee0" : "#354965",
                  }}
                  labelFormatter={(value) => `Month: ${value}`}
                />
                <Bar
                  maxBarSize={70}
                  dataKey="count"
                  fill="#354965"
                  name="Conversations"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
