"use client";

import { format } from "date-fns";
import { AlertCircle, Building2, Calendar, Clock, Eye, Globe, TrendingDown } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet";
import { getSchedulesByContentId } from "@/features/aisha-scheduler/services/aisha-scheduler.service";
import { useBrand } from "@/features/brand/hooks/use-brand";
import { ActivityType } from "@/features/dashboard/types";
import { useClearNotification } from "@/features/notifications/hooks/use-clear-notification";
import type { Notification } from "@/features/notifications/types/notification-types";
import { ensureUtcTimestamp } from "@/utils/date";

import { formatNotificationDescription } from "../utils/format-description";
import { getNotificationRoute } from "../utils/get-notification-route";
import { parseNotificationMetaData } from "../utils/meta-parser";

interface NotificationDialogProps {
  notification: Notification | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate?: () => void;
}

export function NotificationDialog({ notification, open, onOpenChange, onNavigate }: NotificationDialogProps) {
  const router = useRouter();
  const { clearNotification } = useClearNotification();

  const meta = React.useMemo(
    () => (notification ? parseNotificationMetaData(notification.metaData) : null),
    [notification],
  );

  const route = React.useMemo(() => getNotificationRoute(meta), [meta]);

  const formatted = React.useMemo(
    () => (notification ? formatNotificationDescription(notification.description, meta) : null),
    [notification, meta],
  );

  const brandId = open && meta?.ActivityType === ActivityType.BrandCreated ? meta.BrandId : undefined;
  const { data: brand, isLoading: isBrandLoading, isError: isBrandError } = useBrand(brandId);

  const handleClose = () => {
    if (notification && !notification.isRead) {
      clearNotification(notification.notificationId);
    }
    onOpenChange(false);
  };

  const handleNavigate = () => {
    if (!route) return;
    if (notification && !notification.isRead) {
      clearNotification(notification.notificationId);
    }
    onOpenChange(false);
    onNavigate?.();
    router.push(route.url);
  };

  const [detailSheet, setDetailSheet] = React.useState<{
    schedulerId: number;
    activityType?: number;
  } | null>(null);

  const handleViewPost = async () => {
    if (!meta?.AishaAIContentId) return;

    let schedulerId = meta.AishaSchedulerId;

    if (!schedulerId) {
      try {
        const schedulers = await getSchedulesByContentId(meta.AishaAIContentId);
        schedulerId = schedulers[0]?.bentoSchedulerId;
        if (!schedulerId) return;
      } catch {
        return;
      }
    }

    setDetailSheet({ schedulerId, activityType: meta.ActivityType });
    if (notification && !notification.isRead) {
      clearNotification(notification.notificationId);
    }
    onOpenChange(false);
  };

  if (!notification) {
    return (
      <SchedulerDetailSheet
        schedulerId={detailSheet?.schedulerId ?? null}
        open={detailSheet !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setDetailSheet(null);
        }}
        activityType={detailSheet?.activityType}
      />
    );
  }

  const platformDisplayName = (platform: string) => {
    const names: Record<string, string> = {
      facebook: "Facebook",
      instagram: "Instagram",
      tiktok: "TikTok",
      twitter: "Twitter",
      linkedin: "LinkedIn",
      youtube: "YouTube",
    };
    return names[platform.toLowerCase()] ?? platform;
  };

  const getNotificationBadgeStyles = (type: string) => {
    const styles: Record<string, string> = {
      success:
        "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800",
      error: "bg-destructive/15 text-destructive border-destructive/30",
      critical: "bg-destructive/15 text-destructive border-destructive/30",
      warning:
        "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800",
      info: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800",
    };

    return styles[type.toLowerCase()] ?? "bg-secondary text-secondary-foreground";
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-lg lg:max-w-2xl overflow-hidden [&>button[class*='absolute'][class*='right-4']]:cursor-pointer">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4">
              <DialogTitle className="text-lg">{notification.title}</DialogTitle>
            </div>
          </DialogHeader>
          <DialogDescription className="text-xs text-muted-foreground">
            {format(new Date(ensureUtcTimestamp(notification.createdAt)), "PPpp")}
            <br />
            {notification.notificationType.toLowerCase() !== "info" && (
              <Badge
                variant="outline"
                className={`shrink-0 mt-3 ${getNotificationBadgeStyles(notification.notificationType)}`}
              >
                {notification.notificationType}
              </Badge>
            )}
          </DialogDescription>
          <div className="mt-2 space-y-3 min-w-0">
            <p className="text-sm leading-relaxed">{formatted?.summary ?? notification.description}</p>
            {formatted?.reason && (
              <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  <p className="text-sm leading-relaxed text-destructive/90">{formatted.reason}</p>
                </div>
                {formatted.errorCode && (
                  <div className="flex items-center gap-2 pl-6">
                    <span className="text-xs text-muted-foreground">Error code:</span>
                    <code className="text-xs bg-destructive/10 text-destructive px-1.5 py-0.5 rounded font-mono">
                      {formatted.errorCode}
                    </code>
                  </div>
                )}
              </div>
            )}
            {!formatted?.reason && formatted?.errorCode && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Error code:</span>
                <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{formatted.errorCode}</code>
              </div>
            )}

            {/* Platform & Page context */}
            {(meta?.Platform || meta?.PageName) && (
              <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-3 py-2.5">
                <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                  {meta.Platform && <span className="text-sm font-medium">{platformDisplayName(meta.Platform)}</span>}
                  {meta.Platform && meta.PageName && <span className="text-muted-foreground">·</span>}
                  {meta.PageName && <span className="text-sm text-muted-foreground truncate">{meta.PageName}</span>}
                </div>
              </div>
            )}

            {/* Brand preview (BrandCreated) */}
            {meta?.ActivityType === ActivityType.BrandCreated && (
              <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-3 py-2.5">
                {isBrandLoading ? (
                  <>
                    <Skeleton className="h-10 w-10 rounded-md shrink-0" />
                    <Skeleton className="h-4 w-32" />
                  </>
                ) : isBrandError ? (
                  <span className="text-sm text-muted-foreground">Could not load brand details.</span>
                ) : (
                  <>
                    {brand?.logoUrl ? (
                      <Image
                        src={brand.logoUrl}
                        alt={brand.name}
                        width={40}
                        height={40}
                        className="rounded-md object-cover shrink-0"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted shrink-0">
                        <Building2 className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                    <span className="text-sm font-medium">{brand?.name ?? "New Brand"}</span>
                  </>
                )}
              </div>
            )}

            {/* Scheduled publish time (PostApprovalPending) */}
            {meta?.ScheduledPublishTime && (
              <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 dark:border-blue-800 dark:bg-blue-950/20">
                <Calendar className="h-4 w-4 text-blue-500 shrink-0" />
                <div className="text-sm">
                  <span className="text-muted-foreground">Scheduled for </span>
                  <span className="font-medium">
                    {format(new Date(ensureUtcTimestamp(meta.ScheduledPublishTime)), "PPp")}
                  </span>
                </div>
              </div>
            )}

            {/* Peak window details (PeakWindowDetected) */}
            {meta?.ActivityType === ActivityType.PeakWindowDetected && meta.PeakHourUtc != null && (
              <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Clock className="h-4 w-4 text-blue-500" />
                  Peak Window
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <div className="text-lg font-semibold">{meta.PeakHourUtc}:00</div>
                    <div className="text-xs text-muted-foreground">Peak Hour (UTC)</div>
                  </div>
                  {meta.PeakStart && meta.PeakEnd && (
                    <div>
                      <div className="text-lg font-semibold">
                        {format(new Date(meta.PeakStart), "h:mm a")}–{format(new Date(meta.PeakEnd), "h:mm a")}
                      </div>
                      <div className="text-xs text-muted-foreground">Window</div>
                    </div>
                  )}
                  {meta.DayOfWeek != null && (
                    <div>
                      <div className="text-lg font-semibold">
                        {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][meta.DayOfWeek]}
                      </div>
                      <div className="text-xs text-muted-foreground">Day</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {meta?.DropPercentage != null && (
              <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400">
                  <TrendingDown className="h-4 w-4" />
                  Engagement Drop
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-lg font-semibold text-amber-600 dark:text-amber-400">
                      {meta.DropPercentage.toFixed(1)}%
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Drop
                      {meta.ComparisonDays ? ` in last ${meta.ComparisonDays}d` : ""}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-lg font-semibold text-muted-foreground">
                      {meta.PreviousEngagement?.toFixed(2)}%
                    </span>
                    <span className="text-xs text-muted-foreground">Previous</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-lg font-semibold">{meta.CurrentEngagement?.toFixed(2)}%</span>
                    <span className="text-xs text-muted-foreground">Current</span>
                  </div>
                </div>
              </div>
            )}
            {notification.link && (
              <a
                href={notification.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline inline-block"
              >
                View Details →
              </a>
            )}
          </div>
          <DialogFooter>
            {meta?.AishaAIContentId && route?.label !== "Review Post" && (
              <Button variant="outline" onClick={handleViewPost} data-testid="notification-view-post-button">
                <Eye className="h-4 w-4" />
                View Post
              </Button>
            )}
            {route && (
              <Button onClick={handleNavigate} data-testid="notification-navigate-button">
                {route.label}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <SchedulerDetailSheet
        schedulerId={detailSheet?.schedulerId ?? null}
        open={detailSheet !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setDetailSheet(null);
        }}
        activityType={detailSheet?.activityType}
      />
    </>
  );
}
