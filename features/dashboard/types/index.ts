/* ─────────────────────────────────────────────────────────────────────────────
 * Enums for Dashboard API
 * ───────────────────────────────────────────────────────────────────────────── */

export enum ActivityCategory {
  Content = 1,
  Analytics = 2,
  System = 3,
}

export enum ActivityType {
  PostCreated = 1,
  PostScheduled = 2,
  PostGuardrailBlocked = 3,
  PostApprovalPending = 4,
  PostPublished = 5,
  PostPublishFailed = 6,
  CommentBurst = 7,
  CommentMarkedCritical = 8,
  ReplyScheduled = 9,
  AutoReplyBurst = 10,
  EngagementDropDetected = 11,
  ConnectionIssue = 12,
  ReplyPublished = 13,
  PeakWindowDetected = 14,
  BrandCreated = 15,
}

export enum EntityType {
  Brand = 1,
  Page = 2,
  Post = 3,
  Comment = 4,
  Reply = 5,
}

export enum ActivitySeverity {
  Information = 1,
  Warning = 2,
  Critical = 3,
}

export enum ActivityStatus {
  Ongoing = 1,
  Completed = 2,
  NeedAction = 3,
}

/* ─────────────────────────────────────────────────────────────────────────────
 * Dashboard API Types
 * ───────────────────────────────────────────────────────────────────────────── */

/**
 * Dashboard summary from /api/Dashboard/summary
 */
export interface DashboardSummary {
  overallSummary: string;
  activeBrands: number;
  scheduledContentsToday: number;
  actionItems: number;
  timesSavedThisMonth: number;
  timesSavedLastMonth: number;
  actionsToday: number;
  approvalsRequiredToday: number;
}

/**
 * Activity item from /api/Dashboard/latest-ai-activity,
 * /api/Dashboard/recent-ai-activity, /api/Dashboard/upcoming-ai-activity
 */
export interface DashboardActivity {
  bentoActivityStreamId: number;
  activityCategory: ActivityCategory;
  activityType: ActivityType;
  entityId: number;
  entityType: EntityType;
  activitySeverity: ActivitySeverity;
  activityStatus: ActivityStatus;
  title: string;
  description: string;
  count: number | null;
  brandId: number;
  brandName: string;
  brandLogoUrl: string;
  startedAt: string;
  endedAt: string;
  platform: string;
}

/**
 * Pending decision from /api/Dashboard/pending-decisions
 */
export interface PendingDecision {
  activityType: ActivityType;
  brands: DashboardActivity[];
}

/**
 * Brand summary item from /api/Dashboard/brands
 */
export interface BrandSummaryItem {
  brandId: number;
  name: string;
  logoUrl: string | null;
  mediaUrl: string | null;
  postScheduledCount: number;
  postPublishedCount: number;
  engagementRate: number;
  isRunningSmoothly: boolean;
  hasPostGuardrailBlocked: boolean;
  hasPostApprovalPending: boolean;
  hasPostPublishFailed: boolean;
  hasCommentMarkedCritical: boolean;
  hasEngagementDropDetected: boolean;
  hasConnectionIssue: boolean;
}

/**
 * Brands response from /api/Dashboard/brands
 */
export interface DashboardBrandsResponse {
  runningSmoothlyCount: number;
  postGuardrailBlockedCount: number;
  postApprovalPendingCount: number;
  postPublishFailedCount: number;
  commentMarkedCriticalCount: number;
  engagementDropDetectedCount: number;
  connectionIssueCount: number;
  brandSummaries: BrandSummaryItem[];
}

/**
 * Post planning item from /api/PostPlanning
 */
export interface PostPlanningItem {
  postingPlanId: number;
  planGoal: string;
  userId: number;
  userPageTokenId: number;
  platform: string;
  targetDate: string;
  isAiGenerated: boolean;
}

/**
 * Automation status response from /api/SocialMedia/AutomationStatusCheck
 */
export interface AutomationStatusResponse {
  totalPages: number;
  pagesWithAutoGenerationEnabled: number;
  pagesWithAutooPublishEnabled: number; // backend typo preserved
  pagesWithAutoReplyEnabled: number;
  brandsWithAutoGenerationEnabled: number;
  brandsWithAutoPublishEnabled: number;
  brandsWithAutoReplyEnabled: number;
  pageStatuses: PageAutomationStatus[];
  brandStatuses: BrandAutomationStatus[];
}

/**
 * Individual page automation status
 */
export interface PageAutomationStatus {
  userPageTokenId: number;
  pageName: string;
  isAutoGenerationEnabled: boolean;
  isAutoPublishEnabled: boolean;
  isAutoReplyPublishForComment: boolean;
}

/**
 * Individual brand automation status
 */
export interface BrandAutomationStatus {
  brandId: number;
  brandName: string;
  pagesWithAutoGenerationEnabled: number;
  pagesWithAutoPublishEnabled: number;
  pagesWithAutoReplyEnabled: number;
  pages: PageAutomationStatus[];
}

/**
 * Request body for /api/SocialMedia/ToggleAutomation
 * null = apply to all at that level (null brandId = all brands, null pageId = all pages)
 */
export interface ToggleAutomationRequest {
  brandId: number | null;
  userPageTokenId: number | null;
  enableAutoGeneration: boolean;
  enableAutoPublish: boolean;
  enableAutoReply: boolean;
}

/**
 * Derived automation level for UI color coding (green/yellow/red)
 */
export type AutomationLevel = "all" | "partial" | "none";
