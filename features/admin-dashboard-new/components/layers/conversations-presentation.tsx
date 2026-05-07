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
  ResponsiveContainer,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import {
  TopicCount,
  ConversationTimingHourlyCount,
  ConversationDailyCount,
  ConversationMonthlyCount,
} from "@/features/admin-dashboard-new/types/admin-dashboard-types";
import { LineChart, Line } from "recharts";
import { useTheme } from "next-themes";
const COLORS_LIGHT = ["#3C4254", "#545D76", "#707996"];
const COLORS_DARK = ["#F5F8FF", "#AFB7CD", "#8E97B3"];
// Presentation-specific interfaces
interface ConversationMetrics {
  totalConversations: number;
  abandonmentRatePercent: number;
  abandonedConversations: number;
  avgGenerationsPerConversation: number | string;
}

interface ConversationStatusData {
  completed: number;
  abandoned: number;
  autoArchived: number;
  autoArchivedPercent: number;
}

interface ConversationHealthData {
  name: string;
  value: number;
  fill: string;
}

interface ConversationSummaryData {
  completionRatePercent: number;
  regeneratedItems: number;
  regenerationRatePercent: number;
}

interface ConversationTimingData {
  hourlyCounts: ConversationTimingHourlyCount[];
  peakHour: number;
}

interface ConversationMonthlyData {
  dailyCounts: ConversationDailyCount[];
  monthlyCounts: ConversationMonthlyCount[];
  currentMonth: number;
  currentYear: number;
}

export interface ConversationsPresentationProps {
  // Loading state
  isLoading: boolean;

  // Metrics
  conversationMetrics: ConversationMetrics;

  // Chart data
  topConversationTopics: TopicCount[];
  conversationStatusData: ConversationStatusData;
  conversationHealthData: ConversationHealthData[];
  conversationSummary: ConversationSummaryData;
  conversationTiming: ConversationTimingData;
  conversationMonthly: ConversationMonthlyData;

  // Time selection
  selectedDays: number;
  onDaysChange: (days: number) => void;
  onRefresh: () => void;

  // Theme
  isDark: boolean;
}

export function ConversationsPresentation({
  isLoading,
  conversationMetrics,
  topConversationTopics,
  conversationStatusData,
  conversationHealthData,
  conversationSummary,
  conversationTiming,
  conversationMonthly,
  selectedDays,
  onDaysChange,
  onRefresh,
  isDark,
}: ConversationsPresentationProps) {
  const { theme } = useTheme();
  const COLORS = theme === "dark" ? COLORS_DARK : COLORS_LIGHT;
  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8 overflow-hidden">
      <AdminDashboardHeader
        title="Conversations"
        selectedDays={selectedDays}
        onDaysChange={onDaysChange}
        onRefresh={onRefresh}
        showBadge={true}
        isLoading={isLoading}
      />

      {/* Conversation Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Total Conversations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {conversationMetrics.totalConversations}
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
            <div className="text-2xl font-bold text-red-600">
              {conversationMetrics.abandonmentRatePercent}%
            </div>
            <p className="text-xs text-muted-foreground">
              {conversationMetrics.abandonedConversations} abandoned
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Avg Generations/Conv
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {conversationMetrics.avgGenerationsPerConversation}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Conversation Topics */}
      <Card className="rounded-xl bg-card">
        <CardHeader>
          <CardTitle>Top Conversation Topics</CardTitle>
          <CardDescription>
            Most discussed topics in conversations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topConversationTopics} layout="vertical">
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? "#374151" : "#e5e7eb"}
              />
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={100} />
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
                  textTransform: "capitalize",
                }}
              />
              <Bar dataKey="count" fill="#8884d8" name="Mentions" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Conversation Status and Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle>Conversation Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-green-200/50 dark:bg-green-950 rounded-lg">
                <span className="font-medium">Completed</span>
                <Badge variant="default">
                  {conversationStatusData.completed}
                </Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-200/50 dark:bg-red-950 rounded-lg">
                <span className="font-medium">Abandoned</span>
                <Badge variant="destructive">
                  {conversationStatusData.abandoned}
                </Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-yellow-200/50 dark:bg-yellow-950 rounded-lg">
                <span className="font-medium">Auto Archived</span>
                <Badge variant="outline">
                  {conversationStatusData.autoArchived} (
                  {conversationStatusData.autoArchivedPercent}%)
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle>Conversation Health</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={(conversationHealthData as Record<string, any>[]) || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {conversationHealthData.map((entry, index) => (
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
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics from Conversation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Completion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {conversationSummary.completionRatePercent}%
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Regenerated Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {conversationSummary.regeneratedItems}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Regeneration Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {conversationSummary.regenerationRatePercent}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conversation Timing - Hourly Distribution */}
      {conversationTiming.hourlyCounts.length > 0 && (
        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle>Hourly Conversation Distribution</CardTitle>
            <CardDescription>
              Peak hour: {conversationTiming.peakHour}:00 UTC
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={conversationTiming.hourlyCounts}
                margin={{ top: 15, right: 10, left: -30, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? "#374151" : "#e5e7eb"}
                />
                <XAxis
                  dataKey="hour"
                  tickFormatter={(hour) => `${hour}:00`}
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
                  labelFormatter={(hour) => `${hour}:00 UTC`}
                />
                <Bar
                  dataKey="count"
                  fill="#8884d8"
                  name="Conversations"
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Daily Conversation Trends (Current Month) */}
      {conversationMonthly.dailyCounts.length > 0 && (
        <Card className="rounded-xl bg-card">
          <CardHeader>
            <CardTitle>Daily Conversation Trends</CardTitle>
            <CardDescription>
              {new Date(conversationMonthly.currentYear, conversationMonthly.currentMonth - 1).toLocaleString("default", { month: "long", year: "numeric" })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={conversationMonthly.dailyCounts}
                margin={{ top: 15, right: 10, left: -30, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? "#374151" : "#e5e7eb"}
                />
                <XAxis
                  dataKey="dateUtc"
                  tickFormatter={(date) => new Date(date).getDate().toString()}
                />
                <YAxis />
                <Tooltip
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
                  labelFormatter={(date) =>
                    new Date(date).toLocaleDateString("default", {
                      month: "short",
                      day: "numeric",
                    })
                  }
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#00C49F"
                  strokeWidth={2}
                  dot={false}
                  name="Conversations"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
