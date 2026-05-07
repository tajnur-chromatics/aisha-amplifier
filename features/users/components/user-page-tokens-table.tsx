"use client";

import { Settings, ShieldCheck, Zap } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserPageToken } from "../types/user-tokens.types";
import { UpdatePreferencesDialog } from "./update-preferences-dialog";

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

const PlatformIcon = ({ provider }: { provider: string }) => {
  const normalized = provider.toLowerCase();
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
          {provider.charAt(0).toUpperCase()}
        </div>
      )}
      {provider}
    </span>
  );
};

const AutoFeaturePill = ({ label, enabled }: { label: string; enabled: boolean }) => (
  <span
    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${
      enabled
        ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
        : "bg-muted text-muted-foreground border-border"
    }`}
  >
    <Zap className={`w-2.5 h-2.5 ${enabled ? "" : "opacity-40"}`} />
    {label}
  </span>
);

interface UserPageTokensTableProps {
  tokens: UserPageToken[];
  isLoading: boolean;
  refetch?: () => void;
}

export const UserPageTokensTable = ({ tokens, isLoading, refetch }: UserPageTokensTableProps) => {
  const [selectedToken, setSelectedToken] = useState<UserPageToken | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleOpenDialog = (token: UserPageToken) => {
    setSelectedToken(token);
    setDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-60 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (!tokens || tokens.length === 0) {
    return (
      <div className="p-8 border border-dashed rounded-xl text-center">
        <p className="text-sm text-muted-foreground">No page tokens found</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tokens.map((token) => (
          <div
            key={token.userPageTokenId}
            className="rounded-xl border bg-card p-4 flex flex-col gap-3"
            data-testid="page-token-card"
          >
            {/* Header: avatar + name + status badges */}
            <div className="flex items-start gap-3">
              <div className="relative shrink-0">
                {token.pageProfilePicUrl ? (
                  <Image
                    src={token.pageProfilePicUrl}
                    alt={token.pageName}
                    width={48}
                    height={48}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-border"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-base font-semibold text-muted-foreground ring-2 ring-border">
                    {token.pageName?.charAt(0) ?? "?"}
                  </div>
                )}
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-card ${
                    token.isConnected ? "bg-emerald-500" : "bg-gray-400"
                  }`}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="font-semibold text-sm leading-tight truncate">{token.pageName}</p>
                  <div className="flex items-center gap-1.5 shrink-0">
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
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        token.isActive
                          ? "text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800"
                          : "text-gray-600 bg-gray-50 dark:bg-gray-900/30 border-gray-200"
                      }`}
                    >
                      {token.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
                {/* Labeled page ID */}
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[11px] text-muted-foreground">Page ID:</span>
                  <span className="text-xs font-mono text-muted-foreground truncate">{token.pageId}</span>
                </div>
                {/* Platform + brand */}
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <PlatformIcon provider={token.provider} />
                  <span className="text-[11px] text-muted-foreground">
                    Brand:{" "}
                    <span className="text-xs font-medium text-foreground">
                      {token.brandName || <span className="text-muted-foreground italic">none</span>}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Instagram linked account */}
            {token.instagramUsername ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border/50">
                <InstagramLogo className="w-3.5 h-3.5 shrink-0 text-pink-500" />
                {token.instagramProfilePicUrl && (
                  <Image
                    src={token.instagramProfilePicUrl}
                    alt={token.instagramUsername}
                    width={20}
                    height={20}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                )}
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-medium">@{token.instagramUsername}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-muted-foreground">IG User ID:</span>
                    <span className="text-[11px] font-mono text-muted-foreground">{token.instagramUserId}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30 border border-dashed border-border/50">
                <InstagramLogo className="w-3.5 h-3.5 shrink-0 text-muted-foreground/50" />
                <span className="text-xs text-muted-foreground">No Instagram account linked</span>
              </div>
            )}

            {/* Automation toggles */}
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide mb-1.5">Automation</p>
              <div className="flex flex-wrap gap-1.5">
                <AutoFeaturePill label="Auto Generation" enabled={token.isAutoGenerationEnabled} />
                <AutoFeaturePill label="Auto Publish" enabled={token.isAutoPublishEnabled} />
                <AutoFeaturePill label="Auto Reply" enabled={token.isAutoReplyPublishForComment} />
              </div>
            </div>

            <Separator />

            {/* Admin metadata - labeled key/value grid */}
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide mb-2">Admin References</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] text-muted-foreground">Page Token ID</span>
                  <span className="font-mono font-medium">#{token.userPageTokenId}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] text-muted-foreground">Social Token ID</span>
                  <span className="font-mono font-medium">#{token.userSocialTokenId}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] text-muted-foreground">Brand ID</span>
                  <span className="font-mono font-medium">
                    {token.brandId || <span className="text-muted-foreground italic font-normal">-</span>}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] text-muted-foreground">Can Create Video</span>
                  <span
                    className={`font-medium ${
                      token.canCreateVideo === true
                        ? "text-emerald-600 dark:text-emerald-400"
                        : token.canCreateVideo === false
                          ? "text-red-600 dark:text-red-400"
                          : "text-muted-foreground italic font-normal"
                    }`}
                  >
                    {token.canCreateVideo === null ? "unknown" : token.canCreateVideo ? "Yes" : "No"}
                  </span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Footer */}
            <div className="flex items-center justify-between">
              <ScopesButton csv={token.scopesGrantedCsv} />
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenDialog(token)}
                className="gap-1.5 h-8 text-xs"
                data-testid="update-preferences-button"
              >
                <Settings className="w-3.5 h-3.5" />
                Preferences
              </Button>
            </div>
          </div>
        ))}
      </div>

      {selectedToken && (
        <UpdatePreferencesDialog
          token={selectedToken}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSuccess={refetch}
        />
      )}
    </>
  );
};
