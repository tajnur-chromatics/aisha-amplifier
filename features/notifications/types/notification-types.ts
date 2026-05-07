import type { EntityType } from "@/features/dashboard/types";

export interface Notification {
  notificationId: number;
  title: string;
  description: string;
  userId: number;
  isRead: boolean;
  notificationType: string;
  metaData: string;
  link: string | null;
  createdAt: string;
}

export type Notifications = Notification[];

export interface NotificationParams {
  isRead?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

export interface NotificationMetaData {
  ActivityType?: number;
  EntityType?: EntityType;
  AishaAIContentId?: number;
  AishaSchedulerId?: number;
  BentoCommentId?: number;
  /** Backend sometimes sends CommentId instead of BentoCommentId */
  CommentId?: number;
  PostId?: number;
  Platform?: string;
  BrandId?: number;
  UserPageTokenId?: number;
  /** Used by ConnectionIssueDetected */
  PageTokenId?: number;
  PageName?: string;
  ScheduledPublishTime?: string;
  PeakHourUtc?: number;
  PeakStart?: string;
  PeakEnd?: string;
  DayOfWeek?: number;
  ErrorCode?: string;
  ErrorMessage?: string;
  /** Used by PostGuardrailBlocked */
  Reason?: string;
  DropPercentage?: number;
  PreviousEngagement?: number;
  CurrentEngagement?: number;
  ComparisonDays?: number;
}

export interface PaginationMetadata {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface NotificationsResponse {
  data: Notifications;
  pagination: PaginationMetadata;
}