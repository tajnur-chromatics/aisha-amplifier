"use client";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  // CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip as TooltipHover,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AdminDashboardHeader } from "@/features/admin-dashboard-new/components/ui/admin-dashboard-header";
import {
  AlertCircle,
  // Calendar,
  Gauge,
  Image,
  Info,
  MessagesSquare,
  Newspaper,
  Send,
  TrendingUp,
  UserRoundCheck,
  Video,
} from "lucide-react";
import Link from "next/link";
// import {
//   Area,
//   AreaChart,
//   CartesianGrid,
//   ResponsiveContainer,
//   Tooltip,
//   XAxis,
//   YAxis,
// } from "recharts";
// import { parseBackendTimestamp } from "@/utils/date";

// Types
interface DailyActiveUser {
  dateUtc: string;
  count: number;
}

interface SystemHealthMetrics {
  apiStatus: string;
  apiHealthy: boolean;
  uptimeHours: number;
  uptimeMinutes: number;
}

interface UserActivityMetrics {
  totalUsers: number;
  activeUsers: number;
  activeUsersPercent: number | string;
  totalConversations: number;
}

interface ConnectedAccountsData {
  facebookPages: number;
  instagramAccounts: number;
  tiktokAccounts: number;
}

interface CollectedPostsData {
  facebook: number;
  instagram: number;
}

interface ContentGeneratedData {
  total: number;
  images: number;
  posts: number;
  reels: number;
}

interface PlatformPublishStats {
  total: number;
  images: number;
  posts: number;
  reels: number;
}

interface ContentPublishedData {
  total: number;
  byPlatform: {
    facebook: PlatformPublishStats;
    instagram: PlatformPublishStats;
    tiktok: PlatformPublishStats;
    isRealData: boolean;
  };
  byType: {
    images: number;
    posts: number;
    reels: number;
  };
}

interface SystemAlert {
  show: boolean;
  failureRate: number;
  threshold: number;
  formattedFailedPosts: string;
  selectedDays: number;
}

export interface AdminDashboardOverviewPresentationProps {
  userName: string;
  isLoading: boolean;
  hasError: boolean;
  systemAlert: SystemAlert;
  systemHealthMetrics: SystemHealthMetrics;
  userActivityMetrics: UserActivityMetrics;
  connectedAccountsData: ConnectedAccountsData;
  collectedPostsData: CollectedPostsData;
  contentGeneratedData: ContentGeneratedData;
  contentPublishedData: ContentPublishedData;
  generationToPublishRate: number;
  scheduledPostsCount: number;
  dailyActiveUsersData: DailyActiveUser[];
  selectedDays: number;
  onDaysChange: (days: number) => void;
  onRefresh: () => void;
  isDark: boolean;
}

export function AdminDashboardOverviewPresentation({
  userName,
  isLoading,
  hasError,
  systemAlert,
  systemHealthMetrics,
  userActivityMetrics,
  connectedAccountsData,
  collectedPostsData,
  contentGeneratedData,
  contentPublishedData,
  generationToPublishRate,
  scheduledPostsCount,
  dailyActiveUsersData,
  selectedDays,
  onDaysChange,
  onRefresh,
  isDark,
}: AdminDashboardOverviewPresentationProps) {
  if (hasError) {
    return (
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Failed to load dashboard data. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Time Selector */}
      <AdminDashboardHeader
        title="Dashboard"
        subTitle={`Welcome back, ${userName}. Manage your platform and users.`}
        selectedDays={selectedDays}
        onDaysChange={onDaysChange}
        onRefresh={onRefresh}
        showBadge={true}
        isLoading={isLoading}
      />

      {/* System Health Alert */}
      {systemAlert.show && (
        <Alert variant="destructive">
          <AlertCircle className="h-10 w-10" />
          <AlertTitle className="text-lg font-semibold">
            ATTENTION REQUIRED
          </AlertTitle>
          <AlertTitle>High Failure Rate Detected</AlertTitle>
          <AlertDescription>
            {systemAlert.failureRate.toFixed(2)}% of post generation failed
            (threshold: {systemAlert.threshold}%) — Affecting ~
            {systemAlert.formattedFailedPosts} posts in the last{" "}
            {systemAlert.selectedDays} days.
          </AlertDescription>
        </Alert>
      )}

      {/* KPI Cards Section */}
      <div className="space-y-6">
        {/* Row 1: Total Conversations & Active Users */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
          {/* 1. Total Conversations */}
          <Link href="/admin/analytics" className="block">
            <Card className="h-full hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Conversations
                </CardTitle>
                <MessagesSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {userActivityMetrics.totalConversations.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Conversations started in the last {selectedDays} days
                </p>
              </CardContent>
            </Card>
          </Link>

          {/* 2. Active Users */}
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Users
              </CardTitle>
              <UserRoundCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {userActivityMetrics.activeUsers.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {userActivityMetrics.activeUsersPercent}% of{" "}
                {userActivityMetrics.totalUsers} total users
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Row 2: Connected Accounts */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            Connected Accounts
          </h3>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
            <Card>
              <CardContent className="">
                <div className="flex items-center gap-4">
                  <FacebookLogo className="h-10 w-10" />
                  <div>
                    <p className="text-2xl font-bold">
                      {connectedAccountsData.facebookPages}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Facebook Accounts
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="">
                <div className="flex items-center gap-4">
                  <InstagramLogo className="h-10 w-10" />
                  <div>
                    <p className="text-2xl font-bold">
                      {connectedAccountsData.instagramAccounts}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Instagram Accounts
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            {/* <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <TikTokColorfulLogo className="h-10 w-10" />
                  <div>
                    <p className="text-2xl font-bold">
                      {connectedAccountsData.tiktokAccounts}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      TikTok Accounts
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card> */}
          </div>
        </div>

        {/* Row 3: Collected Posts */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            Collected Posts
          </h3>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
            <Card>
              <CardContent className="">
                <div className="flex items-center gap-4">
                  <FacebookLogo className="h-10 w-10" />
                  <div>
                    <p className="text-2xl font-bold">
                      {collectedPostsData.facebook.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Facebook Posts Collected
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="">
                <div className="flex items-center gap-4">
                  <InstagramLogo className="h-10 w-10" />
                  <div>
                    <p className="text-2xl font-bold">
                      {collectedPostsData.instagram.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Instagram Posts Collected
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Row 4: Content Generated */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Content Generated</h3>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Generated
                </CardTitle>
                <Newspaper className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {contentGeneratedData.total.toLocaleString()}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Images Generated
                </CardTitle>
                <Image className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {contentGeneratedData.images.toLocaleString()}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Posts Generated
                </CardTitle>
                <Newspaper className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {contentGeneratedData.posts.toLocaleString()}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Reels Generated
                </CardTitle>
                <Video className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {contentGeneratedData.reels.toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Row 5: Content Published (Total + By Type in same row) */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Content Published</h3>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Published
                </CardTitle>
                <Send className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {contentPublishedData.total.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  All platforms
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Images Published
                </CardTitle>
                <Image className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {contentPublishedData.byType.images.toLocaleString()}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Posts Published
                </CardTitle>
                <Newspaper className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {contentPublishedData.byType.posts.toLocaleString()}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Reels Published
                </CardTitle>
                <Video className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {contentPublishedData.byType.reels.toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Row 6: Content Published by Platform (Nested Cards) */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            Content Published by Platform
          </h3>
          <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
            {/* Facebook */}
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <FacebookLogo className="h-5 w-5" /> Facebook
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-sm font-medium">Total Published</span>
                  <span className="text-lg font-bold">
                    {contentPublishedData.byPlatform.facebook.total}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-1">
                    <Image className="h-3 w-3" /> Images
                  </span>
                  <span>{contentPublishedData.byPlatform.facebook.images}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-1">
                    <Newspaper className="h-3 w-3" /> Posts
                  </span>
                  <span>{contentPublishedData.byPlatform.facebook.posts}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-1">
                    <Video className="h-3 w-3" /> Reels
                  </span>
                  <span>{contentPublishedData.byPlatform.facebook.reels}</span>
                </div>
              </CardContent>
            </Card>

            {/* Instagram */}
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <InstagramLogo className="h-5 w-5" /> Instagram
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-sm font-medium">Total Published</span>
                  <span className="text-lg font-bold">
                    {contentPublishedData.byPlatform.instagram.total}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-1">
                    <Image className="h-3 w-3" /> Images
                  </span>
                  <span>
                    {contentPublishedData.byPlatform.instagram.images}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-1">
                    <Newspaper className="h-3 w-3" /> Posts
                  </span>
                  <span>{contentPublishedData.byPlatform.instagram.posts}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-1">
                    <Video className="h-3 w-3" /> Reels
                  </span>
                  <span>{contentPublishedData.byPlatform.instagram.reels}</span>
                </div>
              </CardContent>
            </Card>

            {/* TikTok - Dummy Data */}
            <Card className="h-full border-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TikTokColorfulLogo className="h-5 w-5" /> TikTok
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-sm font-medium">Total Published</span>
                  <span className="text-lg font-bold">
                    {contentPublishedData.byPlatform.tiktok.total}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Image className="h-3 w-3" /> Images
                    </span>
                    <span className="text-muted-foreground">
                      {contentPublishedData.byPlatform.tiktok.images}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Newspaper className="h-3 w-3" /> Posts
                    </span>
                    <span className="text-muted-foreground">
                      {contentPublishedData.byPlatform.tiktok.posts}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                      <Video className="h-3 w-3" /> Reels/Videos
                    </span>
                    <span>{contentPublishedData.byPlatform.tiktok.reels}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Row 7: Generation → Publish Rate & Scheduled Posts */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-3">
                Publish Rate
                <TooltipHover>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-medium mb-1">
                      {generationToPublishRate.toFixed(0)} Percentage of
                      generated content that has been published.
                    </p>
                    <p className="text-muted italic">
                      A {generationToPublishRate.toFixed(0)}% publish rate means{" "}
                      {generationToPublishRate >= 100
                        ? "all"
                        : generationToPublishRate >= 75
                        ? "most"
                        : generationToPublishRate >= 50
                        ? "half"
                        : generationToPublishRate >= 25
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
                {generationToPublishRate.toFixed(0)}%
              </div>
              {/* <p className="text-xs text-muted-foreground mt-1">
                Published / Generated × 100
              </p> */}
            </CardContent>
          </Card>
          {/* <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Scheduled Posts
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {scheduledPostsCount.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Posts with future scheduled time
              </p>
            </CardContent>
          </Card> */}
        </div>

        {/* Row 9: Daily Active Users Chart */}
        {/* <Card>
          <CardHeader>
            <CardTitle>Daily Active Users (Last {selectedDays} Days)</CardTitle>
            <CardDescription>User engagement over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart
                data={dailyActiveUsersData}
                margin={{ top: 10, right: 10, left: -30, bottom: 50 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? "#374151" : "#e5e7eb"}
                />
                <XAxis
                  dataKey="dateUtc"
                  tickFormatter={(value) => {
                    const date = parseBackendTimestamp(value);
                    return date.toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                  tick={{ fontSize: 12, fill: isDark ? "#9ca3af" : "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                  minTickGap={5}
                  angle={-35}
                  textAnchor="end"
                />
                <YAxis
                  tick={{ fontSize: 12, fill: isDark ? "#9ca3af" : "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#1f2937" : "#ffffff",
                    border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  labelFormatter={(value) =>
                    parseBackendTimestamp(value).toLocaleDateString()
                  }
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#6366f1"
                  fillOpacity={0.2}
                  fill="#6366f1"
                  name="Active Users"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card> */}

        {/* Row 10: System Health */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">System Health</h3>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-muted">
                    <TrendingUp className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      API Status
                    </p>
                    <p className="text-xl font-bold">
                      {systemHealthMetrics.apiStatus}
                    </p>
                    <p className="text-sm mt-1">
                      Service:{" "}
                      {systemHealthMetrics.apiHealthy ? (
                        <span className="text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full text-xs">
                          Healthy
                        </span>
                      ) : (
                        <span className="text-red-600 bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded-full text-xs">
                          Degraded
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-muted">
                    <Gauge className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      System Uptime
                    </p>
                    <p className="text-xl font-bold">
                      {systemHealthMetrics.uptimeHours}h{" "}
                      {systemHealthMetrics.uptimeMinutes}m
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Time since last restart
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
