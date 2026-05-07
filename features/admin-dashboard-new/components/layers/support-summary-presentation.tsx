"use client";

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
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "next-themes";
import {
  Ticket,
  Clock,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const COLORS_LIGHT = ["#3C4254", "#545D76", "#707996", "#8E97B3", "#AFB7CD"];
const COLORS_DARK = ["#F5F8FF", "#AFB7CD", "#8E97B3", "#707996", "#545D76"];

// Presentation-specific interfaces
interface SupportMetrics {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  reopenedTickets: number;
  averageResponseSeconds: number;
  averageConversationLength: number;
}

interface TicketStatusData {
  name: string;
  value: number;
  fill: string;
}

export interface SupportSummaryPresentationProps {
  // Loading state
  isLoading: boolean;

  // Metrics
  supportMetrics: SupportMetrics;

  // Chart data
  ticketStatusData: TicketStatusData[];

  // Actions
  onRefresh: () => void;

  // Theme
  isDark: boolean;
}

function formatTime(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }
}

export function SupportSummaryPresentation({
  isLoading,
  supportMetrics,
  ticketStatusData,
  onRefresh,
  isDark,
}: SupportSummaryPresentationProps) {
  const { theme } = useTheme();
  const COLORS = theme === "dark" ? COLORS_DARK : COLORS_LIGHT;

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8 overflow-hidden">
      <AdminDashboardHeader
        title="Support Summary"
        selectedDays={0}
        onDaysChange={() => {}}
        onRefresh={onRefresh}
        showBadge={false}
        isLoading={isLoading}
      />

      {/* Main Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {supportMetrics.totalTickets}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {supportMetrics.openTickets}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg Response Time
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatTime(supportMetrics.averageResponseSeconds)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg Conv. Length
            </CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {supportMetrics.averageConversationLength}
            </div>
            <p className="text-xs text-muted-foreground">messages</p>
          </CardContent>
        </Card>
      </div>

      {/* Ticket Status Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle>Ticket Status Distribution</CardTitle>
            <CardDescription>Breakdown by current status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={ticketStatusData as unknown as Record<string, unknown>[]}
                  cx="50%"
                  cy="45%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {ticketStatusData.map((entry, index) => (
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

        <Card className="bg-card rounded-xl">
          <CardHeader>
            <CardTitle>Ticket Status Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-yellow-200/50 dark:bg-yellow-950 rounded-lg">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <span className="font-medium">Open</span>
                </div>
                <Badge variant="outline">{supportMetrics.openTickets}</Badge>
              </div>

              <div className="flex justify-between items-center p-3 bg-blue-200/50 dark:bg-blue-950 rounded-lg">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">In Progress</span>
                </div>
                <Badge variant="outline">
                  {supportMetrics.inProgressTickets}
                </Badge>
              </div>

              <div className="flex justify-between items-center p-3 bg-green-200/50 dark:bg-green-950 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="font-medium">Resolved</span>
                </div>
                <Badge variant="default">{supportMetrics.resolvedTickets}</Badge>
              </div>

              <div className="flex justify-between items-center p-3 bg-gray-200/50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-gray-600" />
                  <span className="font-medium">Closed</span>
                </div>
                <Badge variant="secondary">
                  {supportMetrics.closedTickets}
                </Badge>
              </div>

              <div className="flex justify-between items-center p-3 bg-red-200/50 dark:bg-red-950 rounded-lg">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-red-600" />
                  <span className="font-medium">Reopened</span>
                </div>
                <Badge variant="destructive">
                  {supportMetrics.reopenedTickets}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
