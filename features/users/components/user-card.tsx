"use client";

import { differenceInDays, isValid } from "date-fns";
import { Clock3, Key, type LucideIcon, MessageSquare, Plug, Sparkles, Unplug, Upload } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserPageTokens, useUserSocialTokens } from "@/features/users/hooks/use-user-tokens";
import type { UserDetail } from "@/features/users/types";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { ConnectedPageRow } from "./connected-page-row";
import { ConversationsTable } from "./conversations-table";
import { CreditBalanceCard } from "./credit-balance-card";
import { MetricCard } from "./metric-card";
import { SocialTokenCard } from "./social-token-card";

interface UserCardProps {
  user?: UserDetail;
}

const UserCard = ({ user }: UserCardProps) => {
  if (!user) return null;

  return (
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <div className="space-y-6 2xl:hidden">
          <SupportSnapshotCard user={user} />
          <CreditBalanceCard userId={user.userId} userName={user.name} />
        </div>
        <ConnectedPagesSection user={user} />
        <RecentConversationsSection user={user} />
        <SocialTokensSection userId={user.userId} />
      </div>

      <aside className="hidden space-y-6 2xl:block">
        <SupportSnapshotCard user={user} />
        <CreditBalanceCard userId={user.userId} userName={user.name} />
      </aside>
    </div>
  );
};

export default UserCard;

const sectionClassName = "rounded-3xl border bg-card p-4 sm:p-5";

const SupportSnapshotCard = ({ user }: { user: UserDetail }) => {
  const generated = user.generatedContentCount ?? 0;
  const published = user.publishedContentCount ?? 0;
  const totalConversations = user.totalConversationCount ?? 0;
  const abandoned = user.abandonedConversationCount ?? 0;
  const parsedCreatedAt = parseBackendTimestamp(user.createdAt);
  const accountAgeDays = isValid(parsedCreatedAt) ? differenceInDays(new Date(), parsedCreatedAt) : null;

  return (
    <section className={sectionClassName}>
      <SectionHeader
        icon={Sparkles}
        label="Support snapshot"
        title="Operational summary"
        description="Only the numbers that help support understand whether the user is active, succeeding, or stuck."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <MetricCard
          icon={Sparkles}
          label="Generated"
          value={generated.toLocaleString()}
          breakdown={<span>{published.toLocaleString()} published</span>}
          accent="purple"
          infoTooltip="Total AI generations triggered by this user."
        />
        <MetricCard
          icon={Upload}
          label="Published"
          value={published.toLocaleString()}
          breakdown={
            generated > 0
              ? `${Math.round((published / generated) * 100)}% of generated content`
              : "No published content yet"
          }
          accent="emerald"
          infoTooltip="Generated items that actually made it to a connected destination."
        />
        <MetricCard
          icon={MessageSquare}
          label="Conversations"
          value={totalConversations.toLocaleString()}
          breakdown={<span>{abandoned.toLocaleString()} abandoned before completion</span>}
          accent="blue"
          infoTooltip="Total AI conversations the user started."
        />
        <MetricCard
          icon={Clock3}
          label="Account age"
          value={accountAgeDays !== null ? `${accountAgeDays}d` : "—"}
          breakdown={<span>Since signup</span>}
          accent="amber"
          infoTooltip="Days since the account was created."
        />
      </div>
    </section>
  );
};

const ConnectedPagesSection = ({ user }: { user: UserDetail }) => {
  const { pageTokens } = useUserPageTokens({ userId: user.userId });
  const pages = user.connectedPages ?? [];
  const tokenByPageId = new Map((pageTokens ?? []).map((token) => [token.pageId, token]));

  return (
    <section className={sectionClassName} data-section="connected-platforms">
      <SectionHeader
        icon={Plug}
        label="Connected pages"
        title="Publishing-ready destinations"
        description="This section answers whether the user has somewhere real to publish, reply, and automate against."
        extra={
          <span className="rounded-full border bg-background/40 px-3 py-1 text-sm font-medium text-foreground">
            {pages.length} page{pages.length === 1 ? "" : "s"}
          </span>
        }
      />

      {pages.length === 0 ? (
        <div className="rounded-2xl border bg-background/40 p-8 text-center">
          <Unplug className="mx-auto h-10 w-10 text-muted-foreground/40" />
          <p className="mt-3 text-base font-semibold text-foreground">No connected pages yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
            The user cannot publish until at least one supported page is connected successfully.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pages.map((page) => (
            <ConnectedPageRow
              key={page.pageId}
              userId={user.userId}
              page={page}
              token={tokenByPageId.get(page.pageId)}
            />
          ))}
        </div>
      )}
    </section>
  );
};

const RecentConversationsSection = ({ user }: { user: UserDetail }) => (
  <section className={sectionClassName} data-section="recent-conversations">
    <SectionHeader
      icon={MessageSquare}
      label="Recent conversations"
      title="Latest AI conversation activity"
      description="Conversation history helps support see whether the user is trying to create content or dropping off before results."
      extra={<span className="text-sm font-medium text-foreground">{user.totalConversationCount ?? 0} total</span>}
    />

    <ConversationsTable
      conversations={user.conversations ?? []}
      totalCount={user.totalConversationCount ?? 0}
      completedCount={user.completedConversationCount ?? 0}
      abandonedCount={user.abandonedConversationCount ?? 0}
    />
  </section>
);

const SocialTokensSection = ({ userId }: { userId: number }) => {
  const { socialTokens, isLoading } = useUserSocialTokens({ userId });
  const [open, setOpen] = useState(true);

  return (
    <section className={sectionClassName} data-section="social-tokens">
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <SectionHeader
            icon={Key}
            label="Access tokens"
            title="Authentication and token health"
            description="Token details stay readable here for troubleshooting without taking over the whole overview."
            className="mb-0"
          />

          <div className="flex items-center gap-2 self-start">
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-700 dark:text-emerald-300">
              {isLoading ? "Loading..." : `${socialTokens?.length ?? 0} token${socialTokens?.length === 1 ? "" : "s"}`}
            </span>
            <CollapsibleTrigger asChild>
              <Button variant="ghost">{open ? "Hide tokens" : "Show tokens"}</Button>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent>
          <div className="mt-4 space-y-4">
            {isLoading ? (
              <>
                <Skeleton className="h-56 w-full rounded-2xl" />
                <Skeleton className="h-56 w-full rounded-2xl" />
              </>
            ) : !socialTokens || socialTokens.length === 0 ? (
              <div className="rounded-2xl border bg-background/40 p-8 text-center">
                <p className="text-base font-semibold text-foreground">No social tokens on file</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tokens appear automatically when the user connects a supported social account.
                </p>
              </div>
            ) : (
              socialTokens.map((token) => <SocialTokenCard key={token.userSocialTokenId} token={token} />)
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
};

const SectionHeader = ({
  icon: Icon,
  label,
  title,
  description,
  extra,
  className,
}: {
  icon: LucideIcon;
  label: string;
  title: string;
  description: string;
  extra?: ReactNode;
  className?: string;
}) => (
  <div className={cn("mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between", className)}>
    <div className="min-w-0">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
        </div>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
    {extra ? <div className="shrink-0">{extra}</div> : null}
  </div>
);

export const UserCardSkeleton = () => (
  <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_22rem]">
    <div className="space-y-6">
      <Skeleton className="h-80 w-full rounded-3xl" />
      <Skeleton className="h-80 w-full rounded-3xl 2xl:hidden" />
      <Skeleton className="h-72 w-full rounded-3xl 2xl:hidden" />
      <Skeleton className="h-[34rem] w-full rounded-3xl" />
      <Skeleton className="h-80 w-full rounded-3xl" />
      <Skeleton className="h-[28rem] w-full rounded-3xl" />
    </div>
    <div className="hidden space-y-6 2xl:block">
      <Skeleton className="h-80 w-full rounded-3xl" />
      <Skeleton className="h-72 w-full rounded-3xl" />
    </div>
  </div>
);
