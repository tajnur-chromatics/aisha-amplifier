"use client";

import { useMemo } from "react";
import { ConnectionStatus } from "../types";
import { isTokenExpired, getDaysUntilExpiry } from "@/utils/date";
import { TOKEN_EXPIRY_THRESHOLDS } from "../constants";

export interface ExpiryStatus {
  isExpired: boolean;
  isExpiringSoon: boolean; // < URGENT_DAYS
  isExpiringWarning: boolean; // URGENT_DAYS to WARNING_DAYS
  isValid: boolean;
  daysUntilExpiry: number;
}

/**
 * Hook to calculate Facebook token expiry status
 */
export const useExpiryStatus = (
  connectionStatus: ConnectionStatus | null | undefined
): ExpiryStatus => {
  return useMemo(() => {
    // Default state when not connected
    if (!connectionStatus?.expiresAtUtc) {
      return {
        isExpired: false,
        isExpiringSoon: false,
        isExpiringWarning: false,
        isValid: false,
        daysUntilExpiry: 0,
      };
    }

    const expired = isTokenExpired(connectionStatus.expiresAtUtc);
    const daysUntil = getDaysUntilExpiry(connectionStatus.expiresAtUtc);

    return {
      isExpired: expired,
      isExpiringSoon: !expired && daysUntil < TOKEN_EXPIRY_THRESHOLDS.URGENT_DAYS,
      isExpiringWarning: !expired && daysUntil >= TOKEN_EXPIRY_THRESHOLDS.URGENT_DAYS && daysUntil <= TOKEN_EXPIRY_THRESHOLDS.WARNING_DAYS,
      isValid: !expired && daysUntil > TOKEN_EXPIRY_THRESHOLDS.WARNING_DAYS,
      daysUntilExpiry: daysUntil,
    };
  }, [connectionStatus?.expiresAtUtc]);
};
