"use client";

import { useMemo } from "react";
import { TikTokConnectionStatus } from "../types";
import { isTokenExpired, getDaysUntilExpiry } from "@/utils/date";
import { TOKEN_EXPIRY_THRESHOLDS } from "../constants";

export interface TikTokExpiryStatus {
  // Access token status
  isAccessTokenExpired: boolean;
  isAccessTokenExpiringSoon: boolean;
  isAccessTokenExpiringWarning: boolean;
  accessTokenDaysUntilExpiry: number;
  // Refresh token status
  isRefreshTokenExpired: boolean;
  isRefreshTokenExpiringSoon: boolean;
  isRefreshTokenExpiringWarning: boolean;
  refreshTokenDaysUntilExpiry: number;
  // Combined status
  hasAnyExpiry: boolean;
  hasAnyWarning: boolean;
}

export const useTikTokExpiryStatus = (
  connectionStatus: TikTokConnectionStatus | null | undefined
): TikTokExpiryStatus => {
  return useMemo(() => {
    const defaultStatus: TikTokExpiryStatus = {
      isAccessTokenExpired: false,
      isAccessTokenExpiringSoon: false,
      isAccessTokenExpiringWarning: false,
      accessTokenDaysUntilExpiry: Infinity,
      isRefreshTokenExpired: false,
      isRefreshTokenExpiringSoon: false,
      isRefreshTokenExpiringWarning: false,
      refreshTokenDaysUntilExpiry: Infinity,
      hasAnyExpiry: false,
      hasAnyWarning: false,
    };

    if (!connectionStatus?.isConnected) return defaultStatus;

    // Access token calculations
    const accessExpired = connectionStatus.accessTokenExpiresAtUtc
      ? isTokenExpired(connectionStatus.accessTokenExpiresAtUtc)
      : false;
    const accessDays = connectionStatus.accessTokenExpiresAtUtc
      ? getDaysUntilExpiry(connectionStatus.accessTokenExpiresAtUtc)
      : Infinity;

    // Refresh token calculations
    const refreshExpired = connectionStatus.refreshTokenExpiresAtUtc
      ? isTokenExpired(connectionStatus.refreshTokenExpiresAtUtc)
      : false;
    const refreshDays = connectionStatus.refreshTokenExpiresAtUtc
      ? getDaysUntilExpiry(connectionStatus.refreshTokenExpiresAtUtc)
      : Infinity;

    const { URGENT_DAYS, WARNING_DAYS } = TOKEN_EXPIRY_THRESHOLDS;

    return {
      isAccessTokenExpired: accessExpired,
      isAccessTokenExpiringSoon: !accessExpired && accessDays < URGENT_DAYS,
      isAccessTokenExpiringWarning:
        !accessExpired && accessDays >= URGENT_DAYS && accessDays <= WARNING_DAYS,
      accessTokenDaysUntilExpiry: accessDays,
      isRefreshTokenExpired: refreshExpired,
      isRefreshTokenExpiringSoon: !refreshExpired && refreshDays < URGENT_DAYS,
      isRefreshTokenExpiringWarning:
        !refreshExpired && refreshDays >= URGENT_DAYS && refreshDays <= WARNING_DAYS,
      refreshTokenDaysUntilExpiry: refreshDays,
      hasAnyExpiry: accessExpired || refreshExpired,
      hasAnyWarning:
        (!accessExpired && accessDays <= WARNING_DAYS) ||
        (!refreshExpired && refreshDays <= WARNING_DAYS),
    };
  }, [connectionStatus]);
};
