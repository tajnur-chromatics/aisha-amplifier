"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip as TooltipHover,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminDashboardHeader } from "@/features/admin-dashboard-new/components/ui/admin-dashboard-header";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle,
  Image,
  Info,
  MessageSquare,
  Newspaper,
  Percent,
  RefreshCw,
  Send,
  Video,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnalyticsFilters } from "../ui/publishing-analytics-filter";

interface ContentGenerationMetrics {
  total: number;
  published: number;
  notPublished: number;
  images: number;
  posts: number;
  reels: number;
}

interface PlatformTypeBreakdown {
  images: number;
  posts: number;
  reels: number;
}

interface PublishingMetrics {
  totalPublished: number;
  totalFailed: number;
  totalAttempts: number;
  successRate: number;
  byPlatform: {
    facebook: number;
    instagram: number;
    tiktok: number;
  };
  byType: {
    images: number;
    posts: number;
    reels: number;
  };
  platformDetails: {
    facebook: PlatformTypeBreakdown;
    instagram: PlatformTypeBreakdown;
    tiktok: PlatformTypeBreakdown;
  };
}

interface SchedulerMetrics {
  totalScheduled: number;
  executedSuccessfully: number;
  failed: number;
  instantPublish: number;
  successRate: string;
  isRealData: boolean;
}

interface PublishingErrors {
  total: number;
  byPlatform: {
    facebook: number;
    instagram: number;
    tiktok: number;
  };
  byReason: {
    tokenExpired: number;
    invalidMedia: number;
    rateLimit: number;
    unknown: number;
    isRealData: boolean;
  };
}

interface ConversationMetrics {
  total: number;
  completed: number;
  abandoned: number;
  completionRate: number;
  abandonmentRate: number;
  regenerationRate: number;
  regeneratedItems: number;
}

interface HourlyCount {
  hour?: number;
  hourUtc?: number;
  count: number;
}

interface MonthlyCount {
  year: number;
  month: number;
  count: number;
}

interface DailyCount {
  dateUtc: string;
  count: number;
}

interface AnalyticsPresentationProps {
  selectedDays: number;
  onDaysChange: (days: number) => void;
  selectedPlatform: string;
  onPlatformChange: (platform: string) => void;
  selectedContentType: string;
  onContentTypeChange: (type: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
  isDark: boolean;
  contentGenerationMetrics: ContentGenerationMetrics;
  publishingMetrics: PublishingMetrics;
  schedulerMetrics: SchedulerMetrics;
  publishingErrors: PublishingErrors;
  conversationMetrics: ConversationMetrics;
  peakHoursData: {
    hourlyData: HourlyCount[];
    peakHour: number;
  };
  monthlyBreakdown: MonthlyCount[];
  // Daily conversation trends props
  dailyConversationTrends: DailyCount[];
  selectedYear: number;
  selectedMonth: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  isDailyTrendsLoading: boolean;
}

const COLORS = ["#7071c6", "#f58b5a", "#59b56f", "#e879f9"];

// Month names for display
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function AnalyticsPresentation({
  selectedDays,
  onDaysChange,
  selectedPlatform,
  onPlatformChange,
  selectedContentType,
  onContentTypeChange,
  onRefresh,
  isLoading,
  isDark,
  contentGenerationMetrics,
  publishingMetrics,
  schedulerMetrics,
  publishingErrors,
  conversationMetrics,
  peakHoursData,
  monthlyBreakdown,
  dailyConversationTrends,
  selectedYear,
  selectedMonth,
  onYearChange,
  onMonthChange,
  isDailyTrendsLoading,
}: AnalyticsPresentationProps) {
  // Prepare chart data
  const generatedByTypeData = [
    {
      name: "Images",
      value: contentGenerationMetrics.images,
      color: COLORS[0],
    },
    { name: "Posts", value: contentGenerationMetrics.posts, color: COLORS[1] },
    { name: "Reels", value: contentGenerationMetrics.reels, color: COLORS[2] },
  ];

  const publishedByPlatformData = [
    {
      name: "Facebook",
      value: publishingMetrics.byPlatform.facebook,
      color: "#1877f2",
    },
    {
      name: "Instagram",
      value: publishingMetrics.byPlatform.instagram,
      color: "#e4405f",
    },
    {
      name: "TikTok",
      value: publishingMetrics.byPlatform.tiktok,
      color: "#000000",
    },
  ];

  const peakHoursChartData = peakHoursData.hourlyData.map((item) => ({
    hour: `${(item.hour ?? item.hourUtc ?? 0).toString().padStart(2, "0")}:00`,
    count: item.count,
  }));

  const monthlyChartData = monthlyBreakdown.map((item) => ({
    month: new Date(item.year, item.month - 1).toLocaleDateString(undefined, {
      month: "short",
    }),
    count: item.count,
  }));

  const errorsByReasonData = [
    { name: "Token Expired", value: publishingErrors.byReason.tokenExpired },
    { name: "Invalid Media", value: publishingErrors.byReason.invalidMedia },
    { name: "Rate Limit", value: publishingErrors.byReason.rateLimit },
    { name: "Unknown", value: publishingErrors.byReason.unknown },
  ];

  // Daily conversation trends chart data
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();

  const dailyTrendsChartData = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dateStr = `${selectedYear}-${String(selectedMonth).padStart(
      2,
      "0"
    )}-${String(day).padStart(2, "0")}`;
    const found = dailyConversationTrends.find((d) =>
      d.dateUtc.startsWith(dateStr)
    );
    return {
      day: day.toString(),
      count: found?.count ?? 0,
    };
  });

  // Generate year options (from 2023 to current year)
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from(
    { length: currentYear - 2022 },
    (_, i) => 2023 + i
  );

  // Check if filters are active
  const hasActiveFilters =
    selectedPlatform !== "All" || selectedContentType !== "All";

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminDashboardHeader
        title="Analytics"
        subTitle="Content, publishing, and conversation analytics"
        selectedDays={selectedDays}
        onDaysChange={onDaysChange}
        onRefresh={onRefresh}
        isLoading={isLoading}
      />

      {/* filter */}
      <AnalyticsFilters
        selectedPlatform={selectedPlatform}
        onPlatformChange={onPlatformChange}
        selectedContentType={selectedContentType}
        onContentTypeChange={onContentTypeChange}
      />

      {/* Section: Content & Publishing Analytics */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Content & Publishing Analytics
        </h2>

        {/* Content Generation Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-muted-foreground">
            Content Generation
          </h3>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Generated
                </CardTitle>
                <Newspaper className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {contentGenerationMetrics.total.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Generated → Published
                </CardTitle>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {contentGenerationMetrics.published.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Generated → Not Published
                </CardTitle>
                <XCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-500">
                  {contentGenerationMetrics.notPublished.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">
                  Generated by Type
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Image className="h-3 w-3" /> Images
                  </span>
                  <span className="font-medium">
                    {contentGenerationMetrics.images}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Newspaper className="h-3 w-3" /> Posts
                  </span>
                  <span className="font-medium">
                    {contentGenerationMetrics.posts}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Video className="h-3 w-3" /> Reels
                  </span>
                  <span className="font-medium">
                    {contentGenerationMetrics.reels}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Publishing Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-muted-foreground">
            Publishing
          </h3>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Published
                </CardTitle>
                <Send className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {publishingMetrics.totalPublished.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-3">
                  Publish Success Rate
                  <TooltipHover>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p className="font-medium mb-1">
                        {publishingMetrics.successRate.toFixed(0)} Percentage of
                        generated content that has been published.
                      </p>
                      <p className="text-muted italic">
                        A {publishingMetrics.successRate.toFixed(0)}% publish
                        rate means{" "}
                        {publishingMetrics.successRate >= 100
                          ? "all"
                          : publishingMetrics.successRate >= 75
                          ? "most"
                          : publishingMetrics.successRate >= 50
                          ? "half"
                          : publishingMetrics.successRate >= 25
                          ? "a quarter"
                          : "a small portion"}{" "}
                        of generated content is published.
                      </p>
                    </TooltipContent>
                  </TooltipHover>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {publishingMetrics.successRate.toFixed(0)}%
                </div>
                {/* <p className="text-xs text-muted-foreground mt-1">
                Published / Generated × 100
              </p> */}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Published by Type
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Image className="h-3 w-3" /> Images
                  </span>
                  <span className="font-medium">
                    {publishingMetrics.byType.images}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Newspaper className="h-3 w-3" /> Posts
                  </span>
                  <span className="font-medium">
                    {publishingMetrics.byType.posts}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Video className="h-3 w-3" /> Reels
                  </span>
                  <span className="font-medium">
                    {publishingMetrics.byType.reels}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Platform × Type Detailed Breakdown */}
          <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
            {/* Facebook */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <FacebookLogo className="h-5 w-5" /> Facebook
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-sm font-medium">Total Published</span>
                  <span className="text-lg font-bold">
                    {publishingMetrics.byPlatform.facebook}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Image className="h-3 w-3" /> Images
                    </span>
                    <span>
                      {publishingMetrics.platformDetails.facebook.images}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Newspaper className="h-3 w-3" /> Posts
                    </span>
                    <span>
                      {publishingMetrics.platformDetails.facebook.posts}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Video className="h-3 w-3" /> Reels
                    </span>
                    <span>
                      {publishingMetrics.platformDetails.facebook.reels}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Instagram */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <InstagramLogo className="h-5 w-5" /> Instagram
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-sm font-medium">Total Published</span>
                  <span className="text-lg font-bold">
                    {publishingMetrics.byPlatform.instagram}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Image className="h-3 w-3" /> Images
                    </span>
                    <span>
                      {publishingMetrics.platformDetails.instagram.images}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Newspaper className="h-3 w-3" /> Posts
                    </span>
                    <span>
                      {publishingMetrics.platformDetails.instagram.posts}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Video className="h-3 w-3" /> Reels
                    </span>
                    <span>
                      {publishingMetrics.platformDetails.instagram.reels}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* TikTok */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TikTokColorfulLogo className="h-5 w-5" /> TikTok
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-sm font-medium">Total Published</span>
                  <span className="text-lg font-bold">
                    {publishingMetrics.byPlatform.tiktok}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Image className="h-3 w-3" /> Images
                    </span>
                    <span>
                      {publishingMetrics.platformDetails.tiktok.images}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Newspaper className="h-3 w-3" /> Posts
                    </span>
                    <span>
                      {publishingMetrics.platformDetails.tiktok.posts}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Video className="h-3 w-3" /> Reels
                    </span>
                    <span>
                      {publishingMetrics.platformDetails.tiktok.reels}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Platform breakdown chart */}
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Published by Platform
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={publishedByPlatformData}
                      cx="50%"
                      cy="50%"
                      outerRadius={60}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {publishedByPlatformData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? "white" : "white",
                        border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Generated by Type
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={generatedByTypeData}
                      cx="50%"
                      cy="50%"
                      outerRadius={60}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {generatedByTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? "white" : "white",
                        border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Scheduled vs Instant Publish */}
        {/* <div className="space-y-4">
          <h3 className="text-lg font-medium text-muted-foreground">
            Scheduled vs Instant Publish
          </h3>

          <div className="space-y-4">
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Scheduled Created
                  </CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {schedulerMetrics.totalScheduled}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Executed Successfully
                  </CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {schedulerMetrics.executedSuccessfully}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Failed / Missed
                  </CardTitle>
                  <XCircle className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {schedulerMetrics.failed}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Publish Now
                  </CardTitle>
                  <Send className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {schedulerMetrics.instantPublish}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Scheduler Success Rate
                  </CardTitle>
                  <Percent className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {schedulerMetrics.successRate}%
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div> */}

        {/* Publishing Errors */}
        {/* <div className="space-y-4">
          <h3 className="text-lg font-medium text-muted-foreground">
            Publishing Errors
          </h3>

          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Total Publishing Errors
                </CardTitle>
                <CardDescription>Errors by platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600 mb-4">
                  {publishingErrors.total}
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <FacebookLogo className="h-4 w-4" /> Facebook
                    </span>
                    <span className="font-medium">
                      {publishingErrors.byPlatform.facebook}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <InstagramLogo className="h-4 w-4" /> Instagram
                    </span>
                    <span className="font-medium">
                      {publishingErrors.byPlatform.instagram}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <TikTokColorfulLogo className="h-4 w-4" /> TikTok
                    </span>
                    <span className="font-medium">
                      {publishingErrors.byPlatform.tiktok}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Errors by Reason
                </CardTitle>
                <CardDescription>Breakdown by error type</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={150}>
                  <BarChart data={errorsByReasonData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={100}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip />
                    <Bar dataKey="value" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div> */}
      </div>

      {/* Section: Conversation & Usage Analytics */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Conversation & Usage Analytics
        </h2>

        {/* Conversation Volume */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-muted-foreground">
            Conversation Volume
          </h3>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Conversations
                </CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {conversationMetrics.total.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Completion Rate
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {(100 - conversationMetrics.abandonmentRate).toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {conversationMetrics.total - conversationMetrics.abandoned}{" "}
                  completed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Abandonment Rate
                </CardTitle>
                <XCircle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {conversationMetrics.abandonmentRate.toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {conversationMetrics.abandoned} abandoned
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Regeneration Rate
                </CardTitle>
                <RefreshCw className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {conversationMetrics.regenerationRate.toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {conversationMetrics.regeneratedItems} items regenerated
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {/* Monthly Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                Monthly Conversation Breakdown
              </CardTitle>
              <CardDescription>Conversations per month</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={monthlyChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#1f2937" : "#ffffff",
                      border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#6366f1"
                    strokeWidth={2}
                    dot={{ fill: "#6366f1" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Peak Hours */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Peak Hours</CardTitle>
              <CardDescription>
                Conversation count by hour (Peak:{" "}
                {peakHoursData.peakHour.toString().padStart(2, "0")}:00)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={peakHoursChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis dataKey="hour" tick={{ fontSize: 10 }} interval={2} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#1f2937" : "#ffffff",
                      border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="count" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Daily Conversation Trends */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle className="text-sm font-medium">
                  Daily Conversation Trends
                </CardTitle>
                <CardDescription>
                  {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  value={selectedMonth.toString()}
                  onValueChange={(v) => onMonthChange(parseInt(v))}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTH_NAMES.map((month, idx) => (
                      <SelectItem key={idx + 1} value={(idx + 1).toString()}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={selectedYear.toString()}
                  onValueChange={(v) => onYearChange(parseInt(v))}
                >
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {yearOptions.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isDailyTrendsLoading ? (
              <Skeleton className="w-full h-[300px]" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dailyTrendsChartData}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#1f2937" : "#ffffff",
                      border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                      borderRadius: "8px",
                    }}
                    formatter={(value) => [(value ?? 0) as number, "Conversations"]}
                    labelFormatter={(label) => `Day ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#colorCount)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
