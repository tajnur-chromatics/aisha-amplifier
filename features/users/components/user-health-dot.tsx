"use client";

import { differenceInDays, isPast } from "date-fns";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { UserDetail } from "@/features/users/types";
import type { UserPageToken, UserSocialToken } from "@/features/users/types/user-tokens.types";
import { isLockedNow, type StatusTone, toneDotClasses } from "@/lib/status-tone";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";

interface UserHealthDotProps {
  user: UserDetail;
  creditBalance?: number | null;
  socialTokens?: UserSocialToken[];
  pageTokens?: UserPageToken[];
  className?: string;
}

type Issue = { severity: "blocking" | "warning"; label: string };

export const UserHealthDot = ({ user, creditBalance, socialTokens, pageTokens, className }: UserHealthDotProps) => {
  const issues: Issue[] = [];

  // Blocking
  if (isLockedNow(user.lockoutEnd)) {
    issues.push({ severity: "blocking", label: "Account locked out" });
  }

  if (socialTokens) {
    for (const t of socialTokens) {
      if (t.accessTokenExpiresAtUtc && isPast(parseBackendTimestamp(t.accessTokenExpiresAtUtc))) {
        issues.push({ severity: "blocking", label: `${t.loginMethod || "Social"} access token expired` });
        break;
      }
    }
  }

  if (typeof creditBalance === "number" && creditBalance < 10) {
    issues.push({ severity: "blocking", label: `Very low credit balance (${creditBalance})` });
  }

  // Warnings
  if (socialTokens) {
    for (const t of socialTokens) {
      if (t.accessTokenExpiresAtUtc) {
        const d = parseBackendTimestamp(t.accessTokenExpiresAtUtc);
        if (!isPast(d)) {
          const days = differenceInDays(d, new Date());
          if (days <= 7) {
            issues.push({ severity: "warning", label: `Token expires in ${days}d` });
            break;
          }
        }
      }
    }
  }

  if (pageTokens) {
    const disconnected = pageTokens.filter((p) => !p.isConnected).length;
    if (disconnected > 0) {
      issues.push({ severity: "warning", label: `${disconnected} page(s) disconnected` });
    }
  }

  if (typeof creditBalance === "number" && creditBalance >= 10 && creditBalance < 50) {
    issues.push({ severity: "warning", label: `Low credit balance (${creditBalance})` });
  }

  if ((user.onboardingStep ?? 6) < 6) {
    const ageDays = differenceInDays(new Date(), parseBackendTimestamp(user.createdAt));
    if (ageDays > 7) {
      issues.push({ severity: "warning", label: `Onboarding incomplete after ${ageDays}d` });
    }
  }

  if (user.lastActive) {
    const days = differenceInDays(new Date(), parseBackendTimestamp(user.lastActive));
    if (days > 30) {
      issues.push({ severity: "warning", label: `Inactive ${days}d` });
    }
  }

  if (!user.accountApproved) {
    issues.push({ severity: "warning", label: "Account pending approval" });
  }

  const blocking = issues.filter((i) => i.severity === "blocking");
  const warnings = issues.filter((i) => i.severity === "warning");

  const tone: StatusTone = blocking.length > 0 ? "blocking" : warnings.length > 0 ? "warning" : "healthy";

  const summary =
    blocking.length > 0
      ? `Blocked — ${blocking.length} critical issue${blocking.length > 1 ? "s" : ""}`
      : warnings.length > 0
        ? `Needs attention — ${warnings.length} issue${warnings.length > 1 ? "s" : ""}`
        : "Healthy — no issues detected";

  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={summary}
            className={cn(
              "relative inline-flex items-center justify-center h-5 w-5 rounded-full",
              "hover:scale-110 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              className,
            )}
            data-testid="user-health-dot"
          >
            <span className={cn("h-2.5 w-2.5 rounded-full", toneDotClasses[tone])} />
            {tone !== "healthy" && (
              <span className={cn("absolute inset-0 rounded-full animate-ping opacity-60", toneDotClasses[tone])} />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <div className="space-y-1.5">
            <div className="font-medium text-xs">{summary}</div>
            {issues.length > 0 && (
              <ul className="space-y-1 text-xs">
                {issues.map((issue, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full shrink-0",
                        toneDotClasses[issue.severity === "blocking" ? "blocking" : "warning"],
                      )}
                    />
                    <span>{issue.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
