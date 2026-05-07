"use client";

import { differenceInDays, format, formatDistanceToNow, isPast } from "date-fns";
import { CheckCircle2, ExternalLink, Key, Link2, RefreshCw, ShieldCheck, XCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { UserSocialToken } from "@/features/users/types/user-tokens.types";
import { type StatusTone, tokenExpiryTone, toneBadgeClasses } from "@/lib/status-tone";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { CopyableId } from "./copyable-id";

interface SocialTokenCardProps {
  token: UserSocialToken;
}

const getPlatformLogo = (loginMethod: string | undefined) => {
  const m = (loginMethod || "").toLowerCase();
  if (m.includes("instagram")) return InstagramLogo;
  if (m.includes("tiktok")) return TikTokColorfulLogo;
  return FacebookLogo;
};

const prettyLoginMethod = (loginMethod: string | undefined) => {
  const m = (loginMethod || "").toLowerCase();
  if (m === "meta") return "Meta Facebook";
  if (m === "facebook") return "Facebook";
  if (m === "instagram") return "Instagram";
  if (m === "tiktok") return "TikTok";
  return loginMethod || "Unknown";
};

const expirySummary = (expiresAt: string | null | undefined) => {
  if (!expiresAt) {
    return {
      tone: "neutral" as const,
      label: "No expiry returned",
      exact: null,
      help: "The provider did not return an expiry date for this token.",
    };
  }

  const expiry = parseBackendTimestamp(expiresAt);
  const now = new Date();
  if (isPast(expiry)) {
    const daysAgo = differenceInDays(now, expiry);
    return {
      tone: "blocking" as const,
      label: `Expired ${daysAgo} day${daysAgo === 1 ? "" : "s"} ago`,
      exact: format(expiry, "PPP 'at' p"),
      help: "Reconnect this account before publishing or reply automation fails.",
    };
  }

  const daysLeft = differenceInDays(expiry, now);
  const tone = tokenExpiryTone(expiresAt);
  return {
    tone,
    label: `Expires in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`,
    exact: format(expiry, "PPP 'at' p"),
    help:
      tone === "warning"
        ? "Reconnect soon so the user does not lose publishing access unexpectedly."
        : "No immediate expiry risk is visible from the returned timestamp.",
  };
};

const tokenStateCopy: Record<StatusTone, string> = {
  healthy: "Healthy",
  warning: "Expiring soon",
  blocking: "Expired",
  neutral: "Unknown",
};

export const SocialTokenCard = ({ token }: SocialTokenCardProps) => {
  const PlatformIcon = getPlatformLogo(token.loginMethod);
  const accessSummary = expirySummary(token.accessTokenExpiresAtUtc);
  const refreshSummary = expirySummary(token.refreshTokenExpiresAtUtc);

  const scopes = useMemo(() => {
    if (!token.grantedScopesCsv) return [];
    return token.grantedScopesCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [token.grantedScopesCsv]);

  const lastValidated = token.lastValidatedUtc ? parseBackendTimestamp(token.lastValidatedUtc) : null;
  const lastRefreshed = token.lastRefreshedAtUtc ? parseBackendTimestamp(token.lastRefreshedAtUtc) : null;

  return (
    <article
      className="rounded-2xl border bg-background/40 p-4 sm:p-5"
      data-testid={`social-token-${token.userSocialTokenId}`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex min-w-0 items-start gap-3">
            {token.platformProfilePicUrl ? (
              <Image
                src={token.platformProfilePicUrl}
                alt={token.platformUserName || "token"}
                width={40}
                height={40}
                className="h-10 w-10 rounded-lg object-cover"
              />
            ) : (
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-muted">
                <PlatformIcon className="h-5 w-5" />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="truncate text-base font-semibold text-foreground">
                  {token.platformUserName || "Unknown user"}
                </h4>
                <Badge variant="outline" className="h-6 gap-1 rounded-full px-2.5 text-[11px]">
                  <PlatformIcon className="h-3 w-3" />
                  {prettyLoginMethod(token.loginMethod)}
                </Badge>
                {token.isConnected ? (
                  <Badge
                    variant="outline"
                    className="h-6 gap-1 rounded-full border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11px] text-emerald-700 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="h-3 w-3" /> Connected
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="h-6 gap-1 rounded-full border-red-500/30 bg-red-500/10 px-2.5 text-[11px] text-red-700 dark:text-red-300"
                  >
                    <XCircle className="h-3 w-3" /> Disconnected
                  </Badge>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                <span className="font-medium">Platform user:</span>
                <CopyableId
                  value={token.platformUserId}
                  label="Platform User ID"
                  hint="Facebook/Instagram/TikTok account id"
                />
                {token.pageCount > 0 ? (
                  <Badge variant="secondary" className="h-5 gap-1 rounded-full px-2 text-[10px]">
                    <Link2 className="h-2.5 w-2.5" /> {token.pageCount} page{token.pageCount === 1 ? "" : "s"}
                  </Badge>
                ) : null}
              </div>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                This token tells support whether the connected social account can still authenticate and publish safely.
              </p>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
              toneBadgeClasses[accessSummary.tone],
            )}
          >
            Access token: {tokenStateCopy[accessSummary.tone]}
          </span>
          {token.platformUserLink ? (
            <Link
              href={token.platformUserLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Profile <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <TokenFact
          icon={Key}
          label="Access token"
          value={accessSummary.label}
          help={accessSummary.help}
          exact={accessSummary.exact}
          tone={accessSummary.tone}
        />
        <TokenFact
          icon={RefreshCw}
          label="Refresh token"
          value={refreshSummary.label}
          help={refreshSummary.help}
          exact={refreshSummary.exact}
          tone={refreshSummary.tone}
        />
        <TokenFact
          label="Last validated"
          value={lastValidated ? formatDistanceToNow(lastValidated, { addSuffix: true }) : "No validation recorded"}
          help="Shows the last time the system successfully checked this token."
          exact={lastValidated ? format(lastValidated, "PPP 'at' p") : null}
          tone="neutral"
        />
        <TokenFact
          label="Last refreshed"
          value={lastRefreshed ? formatDistanceToNow(lastRefreshed, { addSuffix: true }) : "No refresh recorded"}
          help="Shows the last token refresh event returned by the backend."
          exact={lastRefreshed ? format(lastRefreshed, "PPP 'at' p") : null}
          tone="neutral"
        />
      </div>

      {scopes.length > 0 && (
        <div className="mt-4 rounded-2xl border bg-card/60 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <ShieldCheck className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="font-medium text-foreground">Granted scopes</span>
            <span className="text-muted-foreground">{scopes.slice(0, 3).join(", ")}</span>
            {scopes.length > 3 ? (
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="rounded-full bg-muted px-2 py-1 text-xs font-medium transition-colors hover:bg-muted/80"
                  >
                    +{scopes.length - 3} more
                  </button>
                </PopoverTrigger>
                <PopoverContent side="top" className="w-64">
                  <div className="mb-2 text-xs font-medium">Granted scopes ({scopes.length})</div>
                  <ul className="max-h-60 space-y-1 overflow-y-auto text-xs font-mono">
                    {scopes.map((s) => (
                      <li key={s} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                        <span className="truncate">{s}</span>
                      </li>
                    ))}
                  </ul>
                </PopoverContent>
              </Popover>
            ) : null}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4 text-sm text-muted-foreground">
        Token ID:{" "}
        <CopyableId value={token.userSocialTokenId} label="User Social Token ID" hint="backend social token row" />
      </div>
    </article>
  );
};

const TokenFact = ({
  icon: Icon,
  label,
  value,
  help,
  exact,
  tone,
}: {
  icon?: typeof Key;
  label: string;
  value: string;
  help: string;
  exact: string | null;
  tone: StatusTone;
}) => (
  <div className="rounded-2xl border bg-card/60 p-4">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
          {label}
        </div>
        <div className="mt-2 text-base font-semibold text-foreground">{value}</div>
      </div>
      {tone !== "neutral" ? (
        <span className={cn("inline-flex rounded-full px-2 py-1 text-[10px] font-semibold", toneBadgeClasses[tone])}>
          {tokenStateCopy[tone]}
        </span>
      ) : null}
    </div>
    <p className="mt-2 text-sm leading-6 text-muted-foreground">{help}</p>
    {exact ? <div className="mt-2 text-xs text-muted-foreground">Exact time: {exact}</div> : null}
  </div>
);
