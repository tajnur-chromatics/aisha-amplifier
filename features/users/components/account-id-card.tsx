"use client";

import { differenceInYears, format, isValid, parseISO } from "date-fns";
import { BadgeCheck, Building2, Fingerprint, Info } from "lucide-react";
import type { ReactNode } from "react";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useTenantUser, useUpdateTenantUser } from "@/features/users/hooks/use-tenant-user";
import type { UserDetail } from "@/features/users/types";
import { countryFlagEmoji } from "@/features/users/utils/country-flag";
import { isLockedNow } from "@/lib/status-tone";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { CopyableId } from "./copyable-id";

interface AccountIdCardProps {
  user: UserDetail;
}

const Row = ({ label, value, tooltip }: { label: ReactNode; value: ReactNode; tooltip?: string }) => (
  <div className="flex items-start justify-between gap-3 py-1.5">
    <div className="flex items-center gap-1 text-xs text-muted-foreground min-w-0">
      <span className="truncate">{label}</span>
      {tooltip && (
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="h-3 w-3 shrink-0 text-muted-foreground/60" />
            </TooltipTrigger>
            <TooltipContent className="text-xs max-w-xs">{tooltip}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
    <div className="text-xs text-foreground text-right min-w-0 max-w-[60%]">{value}</div>
  </div>
);

export const AccountIdCard = ({ user }: AccountIdCardProps) => {
  const { tenantUser } = useTenantUser(user.userId);
  const updateTenantUser = useUpdateTenantUser();

  const locked = isLockedNow(user.lockoutEnd);
  const parsedDob = user.dob ? parseISO(user.dob) : null;
  const validDob = parsedDob && isValid(parsedDob) ? parsedDob : null;
  const age = validDob ? differenceInYears(new Date(), validDob) : null;
  const flag = countryFlagEmoji(user.country);
  const parsedLockoutDate = user.lockoutEnd ? parseBackendTimestamp(user.lockoutEnd) : null;
  const lockoutDate = parsedLockoutDate && isValid(parsedLockoutDate) ? parsedLockoutDate : null;

  const handleManageOrg = (checked: boolean) => {
    if (!tenantUser) return;
    updateTenantUser.mutate({ ...tenantUser, manageOrganization: checked });
  };

  return (
    <section className="rounded-xl border bg-card p-4">
      <header className="flex items-center gap-2 mb-2">
        <div className="h-7 w-7 rounded-lg bg-slate-500/10 text-slate-600 dark:text-slate-300 grid place-items-center">
          <Fingerprint className="h-4 w-4" />
        </div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Account Identity</h3>
      </header>

      <div className="divide-y">
        <Row
          label="User ID"
          tooltip="Numeric primary key. Used in database queries."
          value={<CopyableId value={user.userId} label="User ID" />}
        />
        <Row
          label="Unique ID"
          tooltip="Stable identifier used in backend logs, Sentry, and support traces."
          value={<CopyableId value={user.userUniqueId} label="User Unique ID" />}
        />
        <Row
          label="Email"
          value={
            <div className="flex items-center gap-1 justify-end">
              {user.email ? <CopyableId value={user.email} label="Email" display="text" /> : <span>—</span>}
              {tenantUser?.emailConfirmed ? (
                <TooltipProvider delayDuration={200}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                    </TooltipTrigger>
                    <TooltipContent className="text-xs">Email verified</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : tenantUser ? (
                <span className="text-[10px] text-amber-600 dark:text-amber-400">Unverified</span>
              ) : null}
            </div>
          }
        />
        <Row
          label="Phone"
          value={
            tenantUser?.phoneNumber ? (
              <CopyableId value={tenantUser.phoneNumber} label="Phone" display="text" />
            ) : (
              <span className="text-muted-foreground">—</span>
            )
          }
        />
        <Row
          label="Country"
          value={
            user.country ? (
              <span>
                {flag} {user.country}
              </span>
            ) : (
              <span className="text-muted-foreground">—</span>
            )
          }
        />
        <Row
          label="Gender"
          value={user.gender ? <span>{user.gender}</span> : <span className="text-muted-foreground">—</span>}
        />
        <Row
          label="Date of birth"
          value={
            validDob ? (
              <span>
                {format(validDob, "MMM d, yyyy")}
                {age !== null && <span className="text-muted-foreground ml-1">({age} yrs)</span>}
              </span>
            ) : (
              <span className="text-muted-foreground">—</span>
            )
          }
        />
        <Row
          label="Account approved"
          tooltip="Whether an admin has approved this account to use the product."
          value={
            user.accountApproved ? (
              <span className="text-emerald-600 dark:text-emerald-400">Yes</span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400">Pending</span>
            )
          }
        />
        <Row
          label="Lockout end"
          tooltip="If set and in the future, the user cannot sign in until this time."
          value={
            lockoutDate ? (
              <span className={cn(locked && "text-red-600 dark:text-red-400")}>
                {format(lockoutDate, "MMM d, yyyy 'at' p")}
              </span>
            ) : (
              <span className="text-muted-foreground">Not locked</span>
            )
          }
        />
        <Row
          label={
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-3 w-3" /> Manage organization
            </span>
          }
          tooltip="Grants this user permission to manage their organization's settings and members."
          value={
            tenantUser ? (
              <Switch
                checked={tenantUser.manageOrganization}
                onCheckedChange={handleManageOrg}
                disabled={updateTenantUser.isPending}
                isLoading={updateTenantUser.isPending}
                data-testid="account-manage-org-switch"
              />
            ) : (
              <span className="text-muted-foreground">—</span>
            )
          }
        />
      </div>
    </section>
  );
};
