"use client";

import { format } from "date-fns";
import { ExternalLink, ShieldCheck } from "lucide-react";
import Image from "next/image";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { parseBackendTimestamp } from "@/utils/date";
import type { UserSocialToken } from "../types/user-tokens.types";

const ScopesButton = ({ csv }: { csv: string }) => {
  if (!csv) return null;
  const scopes = csv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs gap-1.5 font-normal text-muted-foreground hover:text-foreground px-2"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {scopes.length} permissions
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-3" align="start">
        <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Granted Permissions</p>
        <div className="flex flex-wrap gap-1.5">
          {scopes.map((scope) => (
            <Badge key={scope} variant="secondary" className="text-xs font-normal rounded-full">
              {scope}
            </Badge>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

const PlatformIcon = ({ loginMethod }: { loginMethod: string }) => {
  const normalized = loginMethod.toLowerCase();
  const logoMap: Record<string, React.ReactNode> = {
    facebook: <FacebookLogo className="w-4 h-4" />,
    instagram: <InstagramLogo className="w-4 h-4" />,
    tiktok: <TikTokLogo className="w-4 h-4" />,
    meta: <FacebookLogo className="w-4 h-4" />,
  };
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize">
      {logoMap[normalized] ?? (
        <div className="w-4 h-4 rounded-full bg-gray-400 flex items-center justify-center text-white text-[10px] font-bold">
          {loginMethod.charAt(0).toUpperCase()}
        </div>
      )}
      {loginMethod}
    </span>
  );
};

interface UserSocialTokensTableProps {
  tokens: UserSocialToken[];
  isLoading: boolean;
}

export const UserSocialTokensTable = ({ tokens, isLoading }: UserSocialTokensTableProps) => {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (!tokens || tokens.length === 0) {
    return (
      <div className="p-8 border border-dashed rounded-xl text-center">
        <p className="text-sm text-muted-foreground">No social tokens found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {tokens.map((token) => {
        const expiresAt = token.accessTokenExpiresAtUtc
          ? format(parseBackendTimestamp(token.accessTokenExpiresAtUtc), "MMM dd, yyyy")
          : null;
        const lastValidated = token.lastValidatedUtc
          ? format(parseBackendTimestamp(token.lastValidatedUtc), "MMM dd, yyyy")
          : null;
        const lastRefreshed = token.lastRefreshedAtUtc
          ? format(parseBackendTimestamp(token.lastRefreshedAtUtc), "MMM dd, yyyy")
          : null;
        const refreshExpires = token.refreshTokenExpiresAtUtc
          ? format(parseBackendTimestamp(token.refreshTokenExpiresAtUtc), "MMM dd, yyyy")
          : null;

        const isExpiringSoon =
          token.accessTokenExpiresAtUtc &&
          parseBackendTimestamp(token.accessTokenExpiresAtUtc).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000;

        return (
          <div
            key={token.userSocialTokenId}
            className="rounded-xl border bg-card p-4 flex items-start gap-4"
            data-testid="social-token-card"
          >
            {/* Avatar */}
            <div className="relative shrink-0">
              {token.platformProfilePicUrl ? (
                <Image
                  src={token.platformProfilePicUrl}
                  alt={token.platformUserName}
                  width={56}
                  height={56}
                  className="w-14 h-14 rounded-full object-cover ring-2 ring-border"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-lg font-semibold text-muted-foreground ring-2 ring-border">
                  {token.platformUserName?.charAt(0) ?? "?"}
                </div>
              )}
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-card ${
                  token.isConnected ? "bg-emerald-500" : "bg-gray-400"
                }`}
              />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 space-y-3">
              {/* Name + status */}
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="min-w-0">
                  <p className="font-semibold text-sm leading-tight">{token.platformUserName}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[11px] text-muted-foreground">Platform User ID:</span>
                    <span className="text-xs font-mono text-muted-foreground">{token.platformUserId}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <Badge
                    variant="outline"
                    className={`text-xs ${
                      token.isConnected
                        ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800"
                        : "text-gray-600 bg-gray-50 dark:bg-gray-900/30 border-gray-200"
                    }`}
                  >
                    {token.isConnected ? "Connected" : "Disconnected"}
                  </Badge>
                  {token.pageCount > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {token.pageCount} page{token.pageCount !== 1 ? "s" : ""}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Platform + profile link */}
              <div className="flex items-center gap-3 flex-wrap">
                <PlatformIcon loginMethod={token.loginMethod} />
                {token.platformUserLink ? (
                  <a
                    href={token.platformUserLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline font-normal"
                  >
                    View Profile <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">No profile link</span>
                )}
              </div>

              <Separator />

              {/* Dates grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] text-muted-foreground uppercase tracking-wide">
                    Access Token Expires
                  </span>
                  <span className={`text-xs font-medium ${isExpiringSoon ? "text-amber-600 dark:text-amber-400" : ""}`}>
                    {expiresAt ?? <span className="text-muted-foreground">-</span>}
                    {isExpiringSoon && <span className="ml-1 text-[10px]">(expiring soon)</span>}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] text-muted-foreground uppercase tracking-wide">Last Validated</span>
                  <span className="text-xs font-medium">
                    {lastValidated ?? <span className="text-muted-foreground">-</span>}
                  </span>
                </div>
                {refreshExpires && (
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] text-muted-foreground uppercase tracking-wide">
                      Refresh Token Expires
                    </span>
                    <span className="text-xs font-medium">{refreshExpires}</span>
                  </div>
                )}
                {lastRefreshed && (
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] text-muted-foreground uppercase tracking-wide">Last Refreshed</span>
                    <span className="text-xs font-medium">{lastRefreshed}</span>
                  </div>
                )}
              </div>

              <Separator />

              {/* Footer: token ID + scopes */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-muted-foreground">Social Token ID:</span>
                  <span className="text-xs font-mono font-medium bg-muted px-1.5 py-0.5 rounded">
                    #{token.userSocialTokenId}
                  </span>
                </div>
                <ScopesButton csv={token.grantedScopesCsv} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
