import { differenceInDays, isPast, isValid } from "date-fns";
import { parseBackendTimestamp } from "@/utils/date";

export type StatusTone = "healthy" | "warning" | "blocking" | "neutral";

export const toneBadgeClasses: Record<StatusTone, string> = {
  healthy: "bg-emerald-500/10 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:text-emerald-300",
  warning: "bg-amber-500/10 text-amber-700 ring-1 ring-inset ring-amber-500/20 dark:text-amber-300",
  blocking: "bg-red-500/10 text-red-700 ring-1 ring-inset ring-red-500/20 dark:text-red-300",
  neutral: "bg-slate-500/10 text-slate-600 ring-1 ring-inset ring-slate-500/20 dark:text-slate-300",
};

export const toneDotClasses: Record<StatusTone, string> = {
  healthy: "bg-emerald-500",
  warning: "bg-amber-500",
  blocking: "bg-red-500",
  neutral: "bg-slate-400",
};

export const toneBarClasses: Record<StatusTone, string> = {
  healthy: "bg-emerald-500",
  warning: "bg-amber-500",
  blocking: "bg-red-500",
  neutral: "bg-slate-400",
};

export function tokenExpiryTone(expiresAt: string | null | undefined): StatusTone {
  if (!expiresAt) return "neutral";
  const date = parseBackendTimestamp(expiresAt);
  if (!isValid(date)) return "neutral";
  if (isPast(date)) return "blocking";
  const daysLeft = differenceInDays(date, new Date());
  if (daysLeft <= 7) return "warning";
  return "healthy";
}

export function creditTone(balance: number | null | undefined): StatusTone {
  if (balance == null) return "neutral";
  if (balance < 10) return "blocking";
  if (balance < 50) return "warning";
  return "healthy";
}

export function lockoutTone(lockoutEnd: string | null | undefined): StatusTone {
  if (!lockoutEnd) return "healthy";
  const date = parseBackendTimestamp(lockoutEnd);
  if (!isValid(date)) return "healthy";
  return isPast(date) ? "healthy" : "blocking";
}

export function isLockedNow(lockoutEnd: string | null | undefined): boolean {
  if (!lockoutEnd) return false;
  const date = parseBackendTimestamp(lockoutEnd);
  if (!isValid(date)) return false;
  return !isPast(date);
}

export function accountTone(opts: { approved: boolean; lockoutEnd?: string | null }): StatusTone {
  if (isLockedNow(opts.lockoutEnd)) return "blocking";
  if (!opts.approved) return "warning";
  return "healthy";
}

export function onboardingTone(step: number | null | undefined): StatusTone {
  if (step == null) return "neutral";
  if (step >= 6) return "healthy";
  return "warning";
}
