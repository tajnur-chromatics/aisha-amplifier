"use client";

import { format, formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ExternalLink,
  Key,
  Loader2,
  MessageSquare,
  Pencil,
  Plug,
  Power,
  RefreshCw,
  Sparkles,
  Upload,
  Video,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAnalyzeUserBrandData } from "@/features/users/hooks/use-user-brand-data";
import type { ConnectedPage } from "@/features/users/types";
import type { UserPageToken } from "@/features/users/types/user-tokens.types";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { CopyableId } from "./copyable-id";
import { UpdatePreferencesDialog } from "./update-preferences-dialog";

interface ConnectedPageRowProps {
  userId: number;
  page: ConnectedPage;
  token?: UserPageToken;
}

type SwitchKey =
  | "isAutoGenerationEnabled"
  | "isAutoPublishEnabled"
  | "isAutoReplyPublishForComment"
  | "isActive"
  | "isConnected"
  | "canCreateVideo";

const switchMeta: Record<SwitchKey, { label: string; icon: React.ElementType; tooltip: string }> = {
  isAutoGenerationEnabled: {
    label: "Auto-Generation",
    icon: Sparkles,
    tooltip: "Automatically generate new posts for this page on a schedule.",
  },
  isAutoPublishEnabled: {
    label: "Auto-Publish",
    icon: Upload,
    tooltip: "Automatically publish approved generated posts without manual review.",
  },
  isAutoReplyPublishForComment: {
    label: "Auto-Reply",
    icon: MessageSquare,
    tooltip: "Automatically generate and post AI replies to incoming comments on this page.",
  },
  isActive: {
    label: "Active",
    icon: Power,
    tooltip: "When off, this page is paused — no generation, publishing, or replies.",
  },
  isConnected: {
    label: "Connected",
    icon: Plug,
    tooltip: "Marks whether the page's access tokens are valid. Turning off stops all API calls to this page.",
  },
  canCreateVideo: {
    label: "Create Video",
    icon: Video,
    tooltip: "Allow generation of video content (reels) for this page.",
  },
};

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

export const ConnectedPageRow = ({ userId, page, token }: ConnectedPageRowProps) => {
  const analyzeMutation = useAnalyzeUserBrandData();

  const flags = useMemo(
    () => ({
      isAutoGenerationEnabled: token?.isAutoGenerationEnabled ?? false,
      isAutoPublishEnabled: token?.isAutoPublishEnabled ?? false,
      isAutoReplyPublishForComment: token?.isAutoReplyPublishForComment ?? false,
      isActive: token?.isActive ?? page.isActive,
      isConnected: token?.isConnected ?? true,
      canCreateVideo: token?.canCreateVideo ?? false,
    }),
    [token, page.isActive],
  );

  const [prefsOpen, setPrefsOpen] = useState(false);

  const loginMethod = token?.loginMethod || page.loginMethod;
  const PlatformIcon = getPlatformLogo(loginMethod);

  const scopes = useMemo(() => {
    if (!token?.scopesGrantedCsv) return [];
    return token.scopesGrantedCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [token?.scopesGrantedCsv]);

  const handleAnalyze = () => {
    if (!token) return;
    analyzeMutation.mutate(
      { userId, brandId: token.brandId },
      {
        onSuccess: (data) => {
          if (data.isSuccess) toast.success(data.message || "Brand analysis triggered");
          else toast.error(data.message || "Failed to trigger analysis");
        },
        onError: () => toast.error("Failed to trigger analysis"),
      },
    );
  };

  const isDisconnected = token ? !token.isConnected : false;
  const isInactive = token ? !token.isActive : !page.isActive;

  const avatar = page.pageProfilePicUrl || token?.pageProfilePicUrl;
  const igAvatar = page.instagramProfilePicUrl || token?.instagramProfilePicUrl;

  const connectedAt = page.connectedAtUtc ? parseBackendTimestamp(page.connectedAtUtc) : null;

  return (
    <article
      className={cn(
        "group relative rounded-xl border bg-card transition-colors",
        isDisconnected && "border-red-500/30 bg-red-500/[0.02]",
        isInactive && !isDisconnected && "opacity-70",
      )}
      data-testid={`connected-page-row-${page.pageId}`}
    >
      {/* Platform accent bar */}
      <div
        aria-hidden
        className={cn(
          "absolute left-0 top-0 bottom-0 w-1 rounded-l-xl",
          isDisconnected
            ? "bg-red-500"
            : (loginMethod || "").includes("instagram")
              ? "bg-gradient-to-b from-fuchsia-500 via-pink-500 to-orange-500"
              : (loginMethod || "").includes("tiktok")
                ? "bg-foreground"
                : "bg-blue-500",
        )}
      />

      <div className="pl-4 pr-4 py-4">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            {avatar ? (
              <Image
                src={avatar}
                alt={page.pageName}
                width={40}
                height={40}
                className="h-10 w-10 rounded-lg object-cover"
              />
            ) : (
              <div className="h-10 w-10 rounded-lg bg-muted grid place-items-center">
                <PlatformIcon className="h-5 w-5" />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-medium truncate">{page.pageName || "Untitled Page"}</h4>
                <Badge variant="outline" className="text-[10px] h-5 gap-1">
                  <PlatformIcon className="h-3 w-3" />
                  {prettyLoginMethod(loginMethod)}
                </Badge>
                {isDisconnected && (
                  <Badge
                    variant="outline"
                    className="text-[10px] h-5 gap-1 bg-red-500/10 text-red-700 border-red-500/30 dark:text-red-300"
                  >
                    <AlertTriangle className="h-3 w-3" /> Disconnected
                  </Badge>
                )}
                {isInactive && (
                  <Badge variant="outline" className="text-[10px] h-5">
                    Paused
                  </Badge>
                )}
              </div>

              {page.instagramUsername && (
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  {igAvatar ? (
                    <Image
                      src={igAvatar}
                      alt="IG"
                      width={16}
                      height={16}
                      className="h-4 w-4 rounded-full object-cover"
                    />
                  ) : (
                    <InstagramLogo className="h-3 w-3" />
                  )}
                  <span>@{page.instagramUsername}</span>
                  <CopyableId
                    value={page.instagramUserId}
                    label="Instagram User ID"
                    display="hidden"
                    hint="IG graph API user id"
                  />
                </div>
              )}

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                {token?.brandName && (
                  <span className="flex items-center gap-1">
                    <Building2 className="h-3 w-3" /> {token.brandName}
                  </span>
                )}
                {connectedAt && (
                  <TooltipProvider delayDuration={200}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help">
                          Connected {formatDistanceToNow(connectedAt, { addSuffix: true })}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="text-xs">{format(connectedAt, "PPP 'at' p")}</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            {token && (
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 gap-1 text-xs"
                      onClick={() => setPrefsOpen(true)}
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="text-xs max-w-xs">
                    Edit automation and connection preferences for this page.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            <Link
              href={`/admin/users/${userId}/platform/facebook?pageTokenId=${token?.userPageTokenId ?? page.userPageTokenId}`}
            >
              <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs">
                <FacebookLogo className="h-3 w-3" /> FB
              </Button>
            </Link>
            {page.instagramUsername && (
              <Link
                href={`/admin/users/${userId}/platform/instagram?pageTokenId=${token?.userPageTokenId ?? page.userPageTokenId}`}
              >
                <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs">
                  <InstagramLogo className="h-3 w-3" /> IG
                </Button>
              </Link>
            )}
            {token?.brandId ? (
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 gap-1 text-xs"
                      onClick={handleAnalyze}
                      disabled={analyzeMutation.isPending}
                    >
                      {analyzeMutation.isPending ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3 w-3" />
                      )}
                      Re-analyze
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="text-xs max-w-xs">
                    Re-runs brand data analysis for this page's brand. Useful when the brand profile seems stale.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : null}
          </div>
        </div>

        {/* Scopes */}
        {scopes.length > 0 && (
          <div className="mt-3 flex items-center gap-2 text-xs">
            <Key className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">Scopes:</span>
            <span className="text-foreground truncate">{scopes.slice(0, 2).join(", ")}</span>
            {scopes.length > 2 && (
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                  >
                    +{scopes.length - 2} more
                  </button>
                </PopoverTrigger>
                <PopoverContent side="top" className="w-64">
                  <div className="text-xs font-medium mb-2">Granted scopes ({scopes.length})</div>
                  <ul className="space-y-1 text-xs font-mono">
                    {scopes.map((s) => (
                      <li key={s} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />
                        <span className="truncate">{s}</span>
                      </li>
                    ))}
                  </ul>
                </PopoverContent>
              </Popover>
            )}
          </div>
        )}

        {/* Switches grid */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 border-t pt-3">
          {(Object.keys(switchMeta) as SwitchKey[]).map((key) => {
            const meta = switchMeta[key];
            const SwIcon = meta.icon;
            const checked = flags[key];
            const readOnly = !token || isDisconnected;
            return (
              <TooltipProvider key={key} delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-lg border bg-background/50 px-2.5 py-1.5",
                        readOnly && "opacity-60",
                      )}
                    >
                      <span className="flex items-center gap-1.5 text-xs">
                        <SwIcon
                          className={cn(
                            "h-3.5 w-3.5",
                            checked ? "text-emerald-500" : "text-muted-foreground",
                            !checked && "opacity-50",
                          )}
                        />
                        <span className={cn(checked && "font-medium")}>{meta.label}</span>
                      </span>
                      <Switch checked={checked} disabled data-testid={`page-${page.pageId}-switch-${key}`} />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="text-xs max-w-xs">
                    {meta.tooltip}
                    {token && !isDisconnected && " \u2014 click Edit to modify"}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            );
          })}
        </div>

        {/* IDs row */}
        <div className="mt-3 pt-3 border-t flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            Page ID: <CopyableId value={page.pageId} label="Page ID" hint="platform page identifier" />
          </span>
          {token && (
            <>
              <span className="flex items-center gap-1">
                Page Token ID:{" "}
                <CopyableId value={token.userPageTokenId} label="User Page Token ID" hint="backend page token row" />
              </span>
              {token.brandId ? (
                <span className="flex items-center gap-1">
                  Brand ID: <CopyableId value={token.brandId} label="Brand ID" />
                </span>
              ) : null}
              {token.userSocialTokenId ? (
                <span className="flex items-center gap-1">
                  Social Token ID: <CopyableId value={token.userSocialTokenId} label="User Social Token ID" />
                </span>
              ) : null}
              <Link
                href={`https://facebook.com/${page.pageId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center gap-1 hover:text-foreground transition-colors"
              >
                Open on Facebook <ExternalLink className="h-3 w-3" />
              </Link>
            </>
          )}
        </div>

        {isDisconnected && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/5 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <div>
              <span className="font-medium">Page is disconnected.</span> Automations are paused. User must reconnect
              this page to resume generation and publishing.
            </div>
          </div>
        )}
      </div>

      {/* Preferences dialog */}
      {token && <UpdatePreferencesDialog token={token} open={prefsOpen} onOpenChange={setPrefsOpen} />}
    </article>
  );
};
