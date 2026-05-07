import { AlertCircle, AlertTriangle } from "lucide-react";

/**
 * Facebook token expiry thresholds in days
 */
export const TOKEN_EXPIRY_THRESHOLDS = {
  URGENT_DAYS: 7,
  WARNING_DAYS: 15,
} as const;

/**
 * Alert configurations for different expiry states
 */
export const EXPIRY_ALERTS = {
  expired: {
    variant: "destructive" as const,
    icon: AlertCircle,
    title: "Connection Expired",
    description: () =>
      "Your Facebook connection has expired. Please reconnect to continue using social media features.",
  },
  expiringSoon: {
    variant: "destructive" as const,
    icon: AlertCircle,
    title: "Urgent: Connection Expiring Soon",
    description: (days: number) =>
      `Your Facebook connection will expire in ${days} day${
        days !== 1 ? "s" : ""
      }. Reconnect now to avoid interruption of your social media management, scheduled posts, and AI-generated content features.`,
  },
  expiringWarning: {
    variant: "warning" as const,
    icon: AlertTriangle,
    title: "Connection Expiring",
    description: (days: number) =>
      `Your Facebook connection will expire in ${days} days. Consider reconnecting soon to maintain uninterrupted access to your social media features.`,
  },
} as const;
