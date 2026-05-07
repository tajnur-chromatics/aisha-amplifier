"use client";

import { formatDistanceToNow } from "date-fns";
import { Building2, Calendar, Clock3, Mail, MapPin, Phone, ShieldCheck, Unlock, UserRound, Zap } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { useState } from "react";
import { RainbowButton } from "@/components/magicui/rainbow-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useTenantUser, useUpdateTenantUser } from "@/features/users/hooks/use-tenant-user";
import { useUser } from "@/features/users/hooks/use-users";
import { countryFlagEmoji } from "@/features/users/utils/country-flag";
import { isLockedNow } from "@/lib/status-tone";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import AiModalComponent from "./ai-content-modal";
import { CopyableId } from "./copyable-id";
import { CreditAdjustmentDialog } from "./credit-adjustment-dialog";
import SetOnboardingStepDialog, { ONBOARDING_STEP_LABELS } from "./set-onboarding-step-dialog";
import UnlockUserDialog from "./unlock-user-dialog";

interface UserIdentityHeaderProps {
  userId: number;
}

export const UserIdentityHeader = ({ userId }: UserIdentityHeaderProps) => {
  const { user, isLoading } = useUser(userId);
  const { tenantUser } = useTenantUser(userId);
  const updateTenantUser = useUpdateTenantUser();
  const [addCreditOpen, setAddCreditOpen] = useState(false);
  const [deductCreditOpen, setDeductCreditOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [unlockOpen, setUnlockOpen] = useState(false);

  if (isLoading || !user) return <UserIdentityHeaderSkeleton />;

  const locked = isLockedNow(user.lockoutEnd);
  const joinedDate = parseBackendTimestamp(user.createdAt);
  const lastActiveDate = user.lastActive ? parseBackendTimestamp(user.lastActive) : null;
  const flag = countryFlagEmoji(user.country);
  const onboardingLabel =
    user.onboardingStep != null ? (ONBOARDING_STEP_LABELS[user.onboardingStep] ?? "Unknown step") : "Not started";

  const summary = locked
    ? "This account is locked. Clear the lockout before asking the user to try signing in again."
    : !user.accountApproved
      ? "This account is waiting for admin approval. Review the setup before telling the user they are good to go."
      : (user.connectedPages?.length ?? 0) === 0
        ? "The user is approved, but publishing is still blocked because no connected page is available."
        : "The user can access the product and has at least one destination connected for content operations.";

  const handleManageOrgToggle = (checked: boolean) => {
    if (!tenantUser) return;
    updateTenantUser.mutate({ ...tenantUser, manageOrganization: checked });
  };

  return (
    <>
      <section className="rounded-3xl border bg-card p-4 sm:p-6">
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0">
            <div className="flex items-start gap-4">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-muted sm:h-18 sm:w-18">
                <UserRound className="h-8 w-8 text-muted-foreground" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    {user.name}
                  </h1>

                  <Badge
                    className={cn(
                      "h-6 rounded-full px-2.5 text-[11px] font-semibold",
                      locked
                        ? "bg-red-500/10 text-red-700 dark:text-red-300"
                        : !user.accountApproved
                          ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                    )}
                  >
                    {locked ? "Locked account" : !user.accountApproved ? "Pending approval" : "Healthy account"}
                  </Badge>

                  {tenantUser?.manageOrganization ? (
                    <Badge variant="outline" className="h-6 rounded-full px-2.5 text-[11px] font-semibold">
                      <Building2 className="mr-1 h-3 w-3" />
                      Org manager
                    </Badge>
                  ) : null}
                </div>

                <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{summary}</p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                  <SummaryItem
                    icon={Mail}
                    label="Email"
                    value={
                      <div className="flex flex-wrap items-center gap-2">
                        {user.email ? (
                          <CopyableId value={user.email} label="Email" display="text" className="max-w-[18rem]" />
                        ) : (
                          <span>No email on file</span>
                        )}
                        {tenantUser && !tenantUser.emailConfirmed ? (
                          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                            Unverified
                          </span>
                        ) : null}
                      </div>
                    }
                  />
                  <SummaryItem
                    icon={Phone}
                    label="Phone"
                    value={
                      tenantUser?.phoneNumber ? (
                        <CopyableId value={tenantUser.phoneNumber} label="Phone" display="text" />
                      ) : (
                        "No phone number"
                      )
                    }
                  />
                  <SummaryItem
                    icon={MapPin}
                    label="Location"
                    value={`${flag ? `${flag} ` : ""}${user.country || "Country unknown"}`}
                  />
                  <SummaryItem
                    icon={Calendar}
                    label="Joined"
                    value={formatDistanceToNow(joinedDate, { addSuffix: true })}
                    hint="Account age"
                  />
                  <SummaryItem
                    icon={Clock3}
                    label="Last active"
                    value={
                      lastActiveDate ? formatDistanceToNow(lastActiveDate, { addSuffix: true }) : "No activity yet"
                    }
                    hint="Most recent seen time"
                  />
                  <SummaryItem
                    icon={Building2}
                    label="Connected pages"
                    value={`${user.connectedPages?.length ?? 0} linked`}
                    hint={
                      (user.connectedPages?.length ?? 0) > 0
                        ? "Publishing destination available"
                        : "No publishing destination yet"
                    }
                  />
                  <SummaryItem
                    icon={ShieldCheck}
                    label="Support IDs"
                    className="sm:col-span-2 2xl:col-span-3"
                    value={
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-muted-foreground">User</span>
                        <CopyableId value={user.userId} label="User ID" hint="numeric primary key" />
                        <span className="text-muted-foreground">UID</span>
                        <CopyableId
                          value={user.userUniqueId}
                          label="User Unique ID"
                          hint="stable identifier used in backend logs"
                        />
                      </div>
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-background/40 p-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Primary action
            </div>
            <AiModalComponent userId={user.userId}>
              <RainbowButton variant="outline" className="mt-3 h-11 w-full justify-center gap-2">
                <Zap className="h-4 w-4" />
                Trigger Auto Generation
              </RainbowButton>
            </AiModalComponent>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Use this when support needs to manually kick off generation for the user.
            </p>

            <div className="mt-4 rounded-2xl border bg-card/70 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Support tools
              </div>
              <div className="mt-3 grid gap-2">
                <Button variant="outline" className="justify-start" onClick={() => setAddCreditOpen(true)}>
                  Add credits
                </Button>
                <Button variant="outline" className="justify-start" onClick={() => setDeductCreditOpen(true)}>
                  Deduct credits
                </Button>
                <Button variant="outline" className="justify-start" onClick={() => setOnboardingOpen(true)}>
                  {user.onboardingStep != null
                    ? `Adjust onboarding step ${user.onboardingStep}/6`
                    : "Set onboarding step"}
                </Button>
              </div>
              <div className="mt-3 text-xs leading-5 text-muted-foreground">{onboardingLabel}</div>
            </div>

            {tenantUser ? (
              <div className="mt-4 rounded-2xl border bg-card/70 px-3 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground">Manage organization</div>
                    <div className="mt-1 text-xs leading-5 text-muted-foreground">
                      Lets this user manage organization settings and members.
                    </div>
                  </div>
                  <Switch
                    checked={tenantUser.manageOrganization}
                    onCheckedChange={handleManageOrgToggle}
                    disabled={updateTenantUser.isPending}
                    isLoading={updateTenantUser.isPending}
                    data-testid="manage-organization-switch"
                  />
                </div>
              </div>
            ) : null}

            {locked ? (
              <Button variant="outline" className="mt-4 w-full gap-2" onClick={() => setUnlockOpen(true)}>
                <Unlock className="h-4 w-4" />
                Unlock User
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <UnlockUserDialog
        userId={user.userId}
        userName={user.name}
        userLockoutEnd={user.lockoutEnd}
        open={unlockOpen}
        onOpenChange={setUnlockOpen}
      />
      <CreditAdjustmentDialog
        userId={user.userId}
        userName={user.name}
        mode="add"
        open={addCreditOpen}
        onOpenChange={setAddCreditOpen}
      />
      <CreditAdjustmentDialog
        userId={user.userId}
        userName={user.name}
        mode="deduct"
        open={deductCreditOpen}
        onOpenChange={setDeductCreditOpen}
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

const SummaryItem = ({
  icon: Icon,
  label,
  value,
  hint,
  className,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: ReactNode;
  hint?: string;
  className?: string;
}) => (
  <div className={cn("rounded-2xl border bg-background/35 px-4 py-3", className)}>
    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
      <Icon className="h-3.5 w-3.5" />
      {label}
    </div>
    <div className="mt-2 text-sm font-medium text-foreground">{value}</div>
    {hint ? <div className="mt-1 text-xs text-muted-foreground">{hint}</div> : null}
  </div>
);

const UserIdentityHeaderSkeleton = () => (
  <div className="rounded-3xl border bg-card p-4 sm:p-6">
    <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          <Skeleton className="h-16 w-16 rounded-2xl" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-[32rem] max-w-full" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      </div>
      <Skeleton className="h-44 w-full rounded-2xl" />
    </div>
  </div>
);
