// Dashboard Data Types (Summary Overview)
export interface DashboardDataUsers {
  total: number;
  active: number;
}

export interface DashboardDataConversations {
  total: number;
  abandoned: number;
  generated: number;
  regenerated: number;
}

export interface DashboardDataConnectedAccounts {
  facebook: number;
  instagram: number;
  tiktok: number
}

export interface DashboardDataCollectedPosts {
  facebook: number;
  instagram: number;
}

export interface DashboardDataResponse {
  lastCoutDays: number;
  users: DashboardDataUsers;
  conversations: DashboardDataConversations;
  connectedAccounts: DashboardDataConnectedAccounts;
  collectedPosts: DashboardDataCollectedPosts;
}

// Active User Chart Data Types
export interface DailyActiveUser {
  dateUtc: string;
  count: number;
}

export interface ActiveUserChartDataResponse {
  lastCoutDays: number;
  dailyActiveUsers: DailyActiveUser[];
}

// Content Summary Types
export interface ContentSummaryGenerated {
  total: number;
  published: number;
  scheduled: number;
  cancelled: number;
}

export interface ContentSummaryPlatformCount {
  name: string;
  count: number;
}

export interface ContentSummaryPlatformRate {
  name: string;
  ratePercent: number;
}

export interface ContentSummaryPlatform {
  generatedByPlatform: ContentSummaryPlatformCount[];
  publishedByPlatform: ContentSummaryPlatformCount[];
  publishRateByPlatform: ContentSummaryPlatformRate[];
}

export interface ContentSummaryTypeCount {
  name: string;
  count: number;
}

export interface ContentSummaryTypeRate {
  name: string;
  ratePercent: number;
}

export interface ContentSummaryType {
  generatedByType: ContentSummaryTypeCount[];
  publishedByType: ContentSummaryTypeCount[];
  publishRateByType: ContentSummaryTypeRate[];
}

export interface ContentSummaryResponse {
  lastCountDays: number;
  generated: ContentSummaryGenerated;
  platform: ContentSummaryPlatform;
  type: ContentSummaryType;
}

// Conversation Summary Types
export interface ConversationSummaryResponse {
  totalConversations: number;
  completedConversations: number;
  abandonedConversations: number;
  regeneratedItems: number;
  completionRatePercent: number;
  abandonmentRatePercent: number;
  regenerationRatePercent: number;
}

// Conversation Timing Types
export interface ConversationTimingHourlyCount {
  hour: number;
  count: number;
}

export interface ConversationTimingResponse {
  hourlyCounts: ConversationTimingHourlyCount[];
  peakHour: number;
}

// Conversation Monthly Types
export interface ConversationMonthlyCount {
  year: number;
  month: number;
  count: number;
}

export interface ConversationDailyCount {
  dateUtc: string;
  count: number;
}

export interface ConversationMonthlyResponse {
  year: number;
  month: number;
  monthlyCounts: ConversationMonthlyCount[];
  dailyCounts: ConversationDailyCount[];
}

// Support Summary Types
export interface SupportSummaryResponse {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  reopenedTickets: number;
  averageResponseSeconds: number;
  averageConversationLength: number;
}

// System Health Types

export interface SystemHealthResponse {
  totalActiveUsersLast30Days: number;
  activeConversationsNow: number;
  averageResponseTimeMsLast24h: number | null;
  averageResponseTimeMsLast7d: number | null;
  uptimeSeconds: number;
  apiHealthy: boolean;
  apiStatus: string;
  failedGenerationsRatePercentLast30d: number;
  webhookSuccessRatePercentLast30d: number;
  dailyActiveUsers: DailyActiveUser[];
}

// Usage Analytics Types
export interface DailyCount {
  dateUtc: string;
  count: number;
}

export interface WeeklyCount {
  year: number;
  weekNumber: number;
  weekStartUtc: string;
  count: number;
}

export interface MonthlyCount {
  year: number;
  month: number;
  count: number;
}

export interface HourlyCount {
  hourUtc: number;
  count: number;
}

export interface UsageAnalyticsResponse {
  windowDays: number;
  totalConversations: number;
  totalMessagesExchanged: number;
  averageMessagesPerConversation: number | null;
  averageConversationDurationMinutes: number | null;
  conversationCompletionRatePercent: number;
  conversationAbandonmentRatePercent: number;
  dailyConversationCounts: DailyCount[];
  weeklyConversationCounts: WeeklyCount[];
  monthlyConversationCounts: MonthlyCount[];
  peakUsageHours: HourlyCount[];
}

// Content Insights Types
export interface FailureReason {
  reason: string;
  count: number;
}

export interface TypeCount {
  type: string;
  count: number;
}

export interface ContentInsightsResponse {
  windowDays: number;
  totalGenerations: number;
  totalPosts: number;
  totalImages: number;
  totalReels: number;
  totalCompleted: number;
  totalFailed: number;
  postsCompleted: number;
  imagesCompleted: number;
  reelsCompleted: number;
  postsFailed: number;
  imagesFailed: number;
  reelsFailed: number;
  averageGenerationTimeSyncMs: number;
  averageGenerationTimeAsyncMs: number;
  mostGeneratedContentType: string;
  failureReasons: FailureReason[];
  typeCounts: TypeCount[];
}

// Conversation Intelligence Types
export interface TopicCount {
  name: string;
  count: number;
}

export interface ConversationIntelligenceResponse {
  windowDays: number;
  averageGenerationsPerConversation: number;
  totalConversations: number;
  completedConversations: number;
  abandonedConversations: number;
  abandonmentRatePercent: number;
  inactiveApproachingTimeoutCount: number;
  autoArchivedCount: number;
  autoArchivedPercent: number;
  mostCommonUserIntents: string[];
  inactiveApproachingTimeoutTop: string[];
  topConversationTopics: TopicCount[];
}

// Content Quality Types
export interface SentimentCount {
  name: string;
  count: number;
}

export interface ContentQualityResponse {
  windowDays: number;
  favoriteContentRatePercent: number;
  contentWithUserNotesCount: number;
  regenerationRatePercent: number;
  regeneratedRequestsCount: number;
  sentimentDistribution: SentimentCount[];
}

// Publishing Stats Types
export interface PlatformCount {
  name: string;
  count: number;
}

export interface PublishingStatsResponse {
  windowDays: number;
  totalItemsConsidered: number;
  publishedCount: number;
  failedCount: number;
  unpublishedCount: number;
  publishingSuccessRatePercent: number;
  totalErrorEntries: number;
  scheduledPostsByPlatform: PlatformCount[];
  mostPopularPublishingPlatforms: PlatformCount[];
  publishingErrorsByPlatform: PlatformCount[];
}


// User Engagement Types
export interface DailyNewUsers {
  dateUtc: string;
  count: number;
}

export interface WeeklyNewUsers {
  year: number;
  weekNumber: number;
  weekStartUtc: string;
  count: number;
}

export interface MonthlyNewUsers {
  year: number;
  month: number;
  count: number;
}

export interface MostActiveUser {
  userId: number;
  totalGenerations: number;
  conversationCount: number;
}

export interface UserEngagementResponse {
  windowDays: number;
  usersWithConversations: number;
  returningUsersCount: number;
  returningUsersPercent: number;
  retention7DayPercent: number;
  retention30DayPercent: number;
  averageSessionsPerUser: number;
  previousWindowActiveUsers: number;
  churnedUsers: number;
  userChurnRatePercent: number;
  dailyNewUsers: DailyNewUsers[];
  weeklyNewUsers: WeeklyNewUsers[];
  monthlyNewUsers: MonthlyNewUsers[];
  mostActiveUsersTop10: MostActiveUser[];
}

// Error Troubleshooting Types
export interface RecentError {
  source: string;
  id: number;
  occurredAtUtc: string;
  summary: string;
}

export interface FailureReason {
  reason: string;
  count: number;
}

export interface ErrorTroubleshootingResponse {
  windowHours: number;
  failedImageWebhooks: number;
  failedReelWebhooks: number;
  generationTimeoutOccurrences: number;
  conversationsAutoArchived: number;
  totalTimeoutOccurrences: number;
  signalRConnectionIssues: number;
  recentErrors: RecentError[];
  mostCommonFailureReasons: FailureReason[];
}