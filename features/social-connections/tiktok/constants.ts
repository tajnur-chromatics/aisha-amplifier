import { AlertCircle, AlertTriangle } from "lucide-react";

export const TOKEN_EXPIRY_THRESHOLDS = {
  URGENT_DAYS: 7,
  WARNING_DAYS: 15,
} as const;

export const TIKTOK_EXPIRY_ALERTS = {
  accessTokenExpired: {
    variant: "destructive" as const,
    icon: AlertCircle,
    title: "Access Token Expired",
    description: () =>
      "Your TikTok access token has expired. Please disconnect and reconnect your account to continue publishing videos.",
  },
  accessTokenExpiringSoon: {
    variant: "destructive" as const,
    icon: AlertCircle,
    title: "Urgent: Access Token Expiring Soon",
    description: (days: number) =>
      `Your TikTok access token will expire in ${days} day${days !== 1 ? "s" : ""}. Disconnect and reconnect your account to avoid interruption.`,
  },
  accessTokenExpiringWarning: {
    variant: "warning" as const,
    icon: AlertTriangle,
    title: "Access Token Expiring",
    description: (days: number) =>
      `Your TikTok access token will expire in ${days} days. Consider reconnecting soon to avoid interruption.`,
  },
  refreshTokenExpired: {
    variant: "destructive" as const,
    icon: AlertCircle,
    title: "Refresh Token Expired",
    description: () =>
      "Your TikTok refresh token has expired. Please disconnect and reconnect your account.",
  },
  refreshTokenExpiringSoon: {
    variant: "destructive" as const,
    icon: AlertCircle,
    title: "Urgent: Refresh Token Expiring Soon",
    description: (days: number) =>
      `Your TikTok refresh token will expire in ${days} day${days !== 1 ? "s" : ""}. Disconnect and reconnect your account soon.`,
  },
  refreshTokenExpiringWarning: {
    variant: "warning" as const,
    icon: AlertTriangle,
    title: "Refresh Token Expiring",
    description: (days: number) =>
      `Your TikTok refresh token will expire in ${days} days. Consider reconnecting soon.`,
  },
};
