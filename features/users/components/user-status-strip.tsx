"use client";

import { differenceInDays, differenceInHours, differenceInMinutes, isPast, isValid } from "date-fns";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserCredit } from "@/features/users/hooks/use-user-credit";
import { useUserPageTokens, useUserSocialTokens } from "@/features/users/hooks/use-user-tokens";
import { useUser } from "@/features/users/hooks/use-users";
import { accountTone, creditTone, isLockedNow, onboardingTone, type StatusTone } from "@/lib/status-tone";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { CreditAdjustmentDialog } from "./credit-adjustment-dialog";
import SetOnboardingStepDialog, { ONBOARDING_STEP_LABELS } from "./set-onboarding-step-dialog";
import UnlockUserDialog from "./unlock-user-dialog";

interface UserStatusStripProps {
  userId: number;
}

const toneClasses: Record<StatusTone, string> = {
  healthy: "border-emerald-500/25 bg-emerald-500/5",
  warning: "border-amber-500/25 bg-amber-500/5",
  blocking: "border-red-500/25 bg-red-500/5",
  neutral: "border-border bg-background/40",
};

const labelClasses: Record<StatusTone, string> = {
  healthy: "text-emerald-700 dark:text-emerald-300",
  warning: "text-amber-700 dark:text-amber-300",
  blocking: "text-red-700 dark:text-red-300",
  neutral: "text-muted-foreground",
};

const formatRemaining = (target: Date) => {
  const now = new Date();
  if (!isValid(target)) return "Unknown";
  if (target.getTime() <= now.getTime()) return "Expired";
  const mins = differenceInMinutes(target, now);
  if (mins < 60) return `${mins}m left`;
  const hrs = differenceInHours(target, now);
  if (hrs < 24) return `${hrs}h left`;
  const days = differenceInDays(target, now);
  return `${days}d left`;
};

export const UserStatusStrip = ({ userId }: UserStatusStripProps) => {
  const { user, isLoading } = useUser(userId);
  const { credit } = useUserCredit(userId);
  const { pageTokens } = useUserPageTokens({ userId });
  const { socialTokens } = useUserSocialTokens({ userId });

  const [addCreditOpen, setAddCreditOpen] = useState(false);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const tokenStatus = useMemo(() => {
    if (!socialTokens || socialTokens.length === 0) {
      return {
        tone: "neutral" as StatusTone,
        label: "No token on file",
        help: "The user has not connected a social account that produced tokens yet.",
      };
    }

    let expiredCount = 0;
    let expiringCount = 0;

    for (const token of socialTokens) {
      if (!token.accessTokenExpiresAtUtc) continue;
      const expiresAt = parseBackendTimestamp(token.accessTokenExpiresAtUtc);
      if (!isValid(expiresAt)) continue;

      if (isPast(expiresAt)) {
        expiredCount++;
        continue;
      }

      const daysLeft = differenceInDays(expiresAt, new Date());
      if (daysLeft <= 7) expiringCount++;
    }

    if (expiredCount > 0) {
      return {
        tone: "blocking" as StatusTone,
        label: `${expiredCount} expired token${expiredCount === 1 ? "" : "s"}`,
        help: "Reconnect the affected account before publishing or reply automation breaks.",
      };
    }

    if (expiringCount > 0) {
      return {
        tone: "warning" as StatusTone,
        label: `${expiringCount} token${expiringCount === 1 ? "" : "s"} expiring soon`,
        help: "The user should reconnect before expiry to avoid sudden failures.",
      };
    }

    return {
      tone: "healthy" as StatusTone,
      label: "Tokens look healthy",
      help: "No immediate token refresh risk is visible.",
    };
  }, [socialTokens]);

  if (isLoading || !user) return <UserStatusStripSkeleton />;

  const locked = isLockedNow(user.lockoutEnd);
  const accountStatusTone = accountTone({ approved: user.accountApproved, lockoutEnd: user.lockoutEnd });
  const accountState = locked
    ? `Locked for ${formatRemaining(parseBackendTimestamp(user.lockoutEnd!))}`
    : user.accountApproved
      ? "Approved and accessible"
      : "Approval still pending";
  const accountHelp = locked
    ? "The user cannot sign in until the lockout is cleared."
    : user.accountApproved
      ? "No account-access blocker is visible."
      : "Support should review and approve before the user continues.";

  const onboardingStatusTone = onboardingTone(user.onboardingStep);
  const onboardingState = user.onboardingStep != null ? `Step ${user.onboardingStep}/6` : "Not started";
  const onboardingHelp =
    user.onboardingStep != null
      ? (ONBOARDING_STEP_LABELS[user.onboardingStep] ?? "Unknown step")
      : "No onboarding state has been recorded yet.";

  const creditBalance = credit?.balance ?? 0;
  const creditStatusTone = creditTone(creditBalance);
  const creditHelp =
    creditBalance < 10
      ? "This is critically low and can block generation immediately."
      : creditBalance < 50
        ? "This is getting low and support may need to top it up soon."
        : "Balance is healthy for normal use.";

  const connectedPages = user.connectedPages?.length ?? 0;
  const connectedPageTokens = pageTokens?.filter((token) => token.isConnected).length ?? 0;
  const socialTone: StatusTone = connectedPages === 0 ? "blocking" : tokenStatus.tone;
  const socialState = connectedPages === 0 ? "No connected page" : `${connectedPages} pages connected`;
  const socialHelp =
    connectedPages === 0
      ? "Publishing is blocked until the user connects a page."
      : `${connectedPageTokens}/${pageTokens?.length ?? 0} page tokens are connected. ${tokenStatus.help}`;

  return (
    <>
      <section className="rounded-3xl border bg-card p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Needs attention</p>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">What support should check first</h2>
          <p className="text-sm text-muted-foreground">
            Each card answers what the current state means and where support should act next.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
          <StatusCard
            title="Account access"
            tone={accountStatusTone}
            value={accountState}
            help={accountHelp}
            action={
              locked ? (
                <Button size="sm" variant="outline" onClick={() => setUnlockOpen(true)}>
                  Unlock
                </Button>
              ) : null
            }
          />
          <StatusCard
            title="Onboarding"
            tone={onboardingStatusTone}
            value={onboardingState}
            help={onboardingHelp}
            action={
              <Button size="sm" variant="outline" onClick={() => setOnboardingOpen(true)}>
                Adjust step
              </Button>
            }
          />
          <StatusCard
            title="Credits"
            tone={creditStatusTone}
            value={`${creditBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })} available`}
            help={creditHelp}
            action={
              <Button size="sm" variant="outline" onClick={() => setAddCreditOpen(true)}>
                Adjust balance
              </Button>
            }
          />
          <StatusCard
            title="Social access"
            tone={socialTone}
            value={socialState}
            help={socialHelp}
            action={
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const element = document.querySelector('[data-section="connected-platforms"]');
                  element?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                Review
              </Button>
            }
          />
        </div>
      </section>

      <CreditAdjustmentDialog
        userId={user.userId}
        userName={user.name}
        mode="add"
        open={addCreditOpen}
        onOpenChange={setAddCreditOpen}
      />
      <UnlockUserDialog
        userId={user.userId}
        userName={user.name}
        userLockoutEnd={user.lockoutEnd}
        open={unlockOpen}
        onOpenChange={setUnlockOpen}
      />
      <SetOnboardingStepDialog
        userId={user.userId}
        userName={user.name}
        currentStep={user.onboardingStep ?? null}
        open={onboardingOpen}
        onOpenChange={setOnboardingOpen}
      />
    </>
  );
};

const StatusCard = ({
  title,
  tone,
  value,
  help,
  action,
}: {
  title: string;
  tone: StatusTone;
  value: string;
  help: string;
  action?: ReactNode;
}) => (
  <div className={cn("rounded-2xl border p-4", toneClasses[tone])}>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{title}</div>
        <div className={cn("mt-2 text-base font-semibold leading-tight", labelClasses[tone])}>{value}</div>
        <div className="mt-2 text-sm leading-6 text-muted-foreground">{help}</div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  </div>
);

const UserStatusStripSkeleton = () => (
  <div className="rounded-3xl border bg-card p-4 sm:p-5">
    <div className="mb-4 space-y-2">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-6 w-72" />
      <Skeleton className="h-4 w-full max-w-xl" />
    </div>
    <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-32 w-full rounded-2xl" />
      ))}
    </div>
  </div>
);
