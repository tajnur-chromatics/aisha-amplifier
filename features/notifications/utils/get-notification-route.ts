import { ActivityType } from "@/features/dashboard/types";
import type { NotificationMetaData } from "../types/notification-types";

interface NotificationRoute {
  url: string;
  label: string;
}

export function getNotificationRoute(meta: NotificationMetaData | null): NotificationRoute | null {
  if (!meta) return null;

  const { ActivityType: activityType, BrandId, AishaSchedulerId, BentoCommentId, CommentId, AishaAIContentId } = meta;

  // Backend sends BentoCommentId or CommentId depending on the notification source
  const commentId = BentoCommentId ?? CommentId;

  // ActivityType-based routing (preferred)
  if (activityType != null) {
    switch (activityType) {
      case ActivityType.PostCreated: {
        if (AishaAIContentId && BrandId) {
          return {
            url: `/brands/${BrandId}/aisha-ai/generated-content`,
            label: "View Content",
          };
        }
        if (AishaSchedulerId && BrandId) {
          return {
            url: `/brands/${BrandId}/content-studio?details=${AishaSchedulerId}`,
            label: "View Content",
          };
        }
        break;
      }

      case ActivityType.PostGuardrailBlocked: {
        if (AishaSchedulerId && BrandId) {
          return {
            url: `/brands/${BrandId}/content-studio?details=${AishaSchedulerId}`,
            label: "Review Post",
          };
        }
        break;
      }

      case ActivityType.PostApprovalPending: {
        if (AishaSchedulerId && BrandId) {
          return {
            url: `/brands/${BrandId}/content-studio?details=${AishaSchedulerId}`,
            label: "Review Post",
          };
        }
        break;
      }

      case ActivityType.PostPublishFailed: {
        if (AishaSchedulerId && BrandId) {
          return {
            url: `/brands/${BrandId}/content-studio?details=${AishaSchedulerId}`,
            label: "View Failed Post",
          };
        }
        break;
      }

      case ActivityType.PostScheduled:
      case ActivityType.PostPublished: {
        if (AishaSchedulerId && BrandId) {
          return {
            url: `/brands/${BrandId}/content-studio?details=${AishaSchedulerId}`,
            label: "View Post",
          };
        }
        break;
      }

      case ActivityType.CommentMarkedCritical: {
        if (commentId && BrandId) {
          return {
            url: `/brands/${BrandId}/engagement-center?details=${commentId}`,
            label: "View Comment",
          };
        }
        break;
      }

      case ActivityType.CommentBurst:
      case ActivityType.ReplyScheduled:
      case ActivityType.ReplyPublished:
      case ActivityType.AutoReplyBurst: {
        if (commentId && BrandId) {
          return {
            url: `/brands/${BrandId}/engagement-center?details=${commentId}`,
            label: "View Comment",
          };
        }
        if (BrandId) {
          return {
            url: `/brands/${BrandId}/engagement-center`,
            label: "View Engagement",
          };
        }
        break;
      }

      case ActivityType.EngagementDropDetected: {
        if (BrandId) {
          return {
            url: `/brands/${BrandId}/content-hub/feed`,
            label: "View Analytics",
          };
        }
        break;
      }

      case ActivityType.ConnectionIssue: {
        return {
          url: "/settings",
          label: "Go to Settings",
        };
      }

      case ActivityType.PeakWindowDetected: {
        if (BrandId) {
          return {
            url: `/brands/${BrandId}/calendar`,
            label: "View Calendar",
          };
        }
        break;
      }

      case ActivityType.BrandCreated: {
        if (BrandId) {
          return {
            url: `/brands/${BrandId}/overview`,
            label: "View Brand",
          };
        }
        break;
      }
    }
  }

  // Fallback: metadata-field-based routing for notifications without ActivityType
  if (AishaSchedulerId && BrandId) {
    return {
      url: `/brands/${BrandId}/content-studio?details=${AishaSchedulerId}`,
      label: "View Post",
    };
  }
  if (commentId && BrandId) {
    return {
      url: `/brands/${BrandId}/engagement-center?details=${commentId}`,
      label: "View Comment",
    };
  }
  if (AishaAIContentId && BrandId) {
    return {
      url: `/brands/${BrandId}/aisha-ai/generated-content`,
      label: "View Content",
    };
  }

  return null;
}
