"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useUser } from "@/features/users/hooks/use-users";
import { cn } from "@/lib/utils";
import {
  getUserDetailTabHref,
  normalizeUserDetailTab,
  USER_DETAIL_TABS,
  type UserDetailTabKey,
} from "./user-detail-tabs";

interface UserDetailTabNavProps {
  userId: number;
}

interface BadgeCtx {
  connectedPagesCount: number;
}

export const UserDetailTabNav = ({ userId }: UserDetailTabNavProps) => {
  const searchParams = useSearchParams();
  const { user } = useUser(userId);
  const activeTab = normalizeUserDetailTab(searchParams.get("tab"));

  const ctx: BadgeCtx = {
    connectedPagesCount: user?.connectedPages?.length ?? 0,
  };

  return (
    <nav
      className="sticky top-0 z-10 overflow-x-auto rounded-2xl border bg-card/95 px-2 py-2 backdrop-blur"
      aria-label="User sub-sections"
    >
      <div className="flex min-w-max gap-2">
        {USER_DETAIL_TABS.map((tab) => {
          const active = tab.key === activeTab;
          const Icon = tab.icon;
          const badge = getTabBadge(tab.key, ctx);

          return (
            <Link
              key={tab.key}
              href={getUserDetailTabHref(userId, tab.key)}
              scroll={false}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                active
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-background/70 hover:text-foreground",
              )}
              data-testid={`user-tab-${tab.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground")} />
              <span>{tab.label}</span>
              {badge ? (
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                    active ? "bg-primary/12 text-primary" : "bg-muted text-muted-foreground",
                  )}
                >
                  {badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

const getTabBadge = (tab: UserDetailTabKey, ctx: BadgeCtx) => {
  if (tab === "brands" && ctx.connectedPagesCount > 0) {
    return ctx.connectedPagesCount;
  }

  return null;
};
