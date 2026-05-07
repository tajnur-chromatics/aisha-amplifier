"use client";

import { Calendar, MoreVertical, X } from "lucide-react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SheetClose } from "@/components/ui/sheet";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { AishaContentType, AishaSchedulerStatus } from "@/features/aisha-scheduler/types";
import { PLATFORM_COLORS } from "@/features/calendar/types";
import { cn } from "@/lib/utils";

const PLATFORM_LOGOS: Record<string, React.ComponentType<{ className?: string }>> = {
  instagram: InstagramLogo,
  facebook: FacebookLogo,
  tiktok: TikTokLogo,
};

const CONTENT_TYPE_LABELS: Record<AishaContentType, string> = {
  [AishaContentType.Text]: "Post",
  [AishaContentType.Image]: "Photo",
  [AishaContentType.Video]: "Reel",
};

const STATUS_CONFIG: Record<AishaSchedulerStatus, { label: string; color: string }> = {
  [AishaSchedulerStatus.Draft]: {
    label: "Draft",
    color: "text-[#677087]",
  },
  [AishaSchedulerStatus.Scheduled]: {
    label: "Scheduled",
    color: "text-[#2b7fff]",
  },
  [AishaSchedulerStatus.Published]: {
    label: "Published",
    color: "text-green-600 dark:text-green-400",
  },
  [AishaSchedulerStatus.Blocked]: {
    label: "Blocked",
    color: "text-red-500",
  },
  [AishaSchedulerStatus.Failed]: {
    label: "Failed",
    color: "text-red-500",
  },
};

interface DetailSheetHeaderProps {
  post: AishaScheduler;
  onEdit?: () => void;
  onDelete?: () => void;
  onPublishAgain?: () => void;
  onScheduleAgain?: () => void;
  showDelete: boolean;
}

export function DetailSheetHeader({
  post,
  onEdit,
  onDelete,
  onPublishAgain,
  onScheduleAgain,
  showDelete,
}: DetailSheetHeaderProps) {
  const platform = (post.platform ?? "").toLowerCase();
  const PlatformLogo = PLATFORM_LOGOS[platform];
  const colors = PLATFORM_COLORS[platform as keyof typeof PLATFORM_COLORS] || PLATFORM_COLORS.instagram;
  const accountName = post.platformSpecificName ?? "Account";
  const accountInitial = accountName.charAt(0)?.toUpperCase() || platform.charAt(0)?.toUpperCase() || "?";
  const contentTypeLabel = CONTENT_TYPE_LABELS[post.content?.contentType] || "Post";
  const statusConfig = post.status != null ? STATUS_CONFIG[post.status] : null;
  const statusLabel = statusConfig?.label ?? "Unknown";
  const statusColor = statusConfig?.color ?? "text-[#677087]";

  return (
    <div className="flex items-center justify-between px-3.5 py-3 border-b border-[#e5e5ec] dark:border-border">
      <div className="flex items-center gap-2">
        <Avatar className="h-10 w-10 shrink-0">
          <AvatarImage src={post.platformSpecificprofilePic ?? undefined} alt={accountName} />
          <AvatarFallback className={cn("text-sm font-semibold text-white", colors.accent)}>
            {accountInitial}
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-col gap-2">
          <p className="text-[18px] font-semibold text-primary leading-none">{accountName}</p>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {PlatformLogo && <PlatformLogo className="h-3 w-3" />}
              <span className="text-[14px] font-medium text-[#677087] tracking-[-0.28px] capitalize leading-none">
                {platform}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#1877F2]" strokeWidth={0.875} />
              <span className="text-[14px] font-medium text-[#677087] tracking-[-0.28px] leading-none">
                {contentTypeLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full bg-white dark:bg-accent text-[14px] font-semibold",
            statusColor,
          )}
        >
          <Calendar className="h-3.5 w-3.5" />
          {statusLabel}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="More options"
              data-testid="detail-sheet-more-options"
              className="h-10 w-10 rounded-full bg-white dark:bg-accent text-muted-foreground hover:text-foreground hover:bg-gray-200 dark:hover:bg-muted/80"
            >
              <MoreVertical className="h-4 w-4 cursor-pointer" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" collisionPadding={16}>
            {post.status === AishaSchedulerStatus.Published && post.platformLink && (
              <DropdownMenuItem asChild>
                <a href={post.platformLink} target="_blank" rel="noopener noreferrer" className="cursor-pointer">
                  View Post
                </a>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              disabled={post.status !== AishaSchedulerStatus.Draft}
              className={cn(
                post.status !== AishaSchedulerStatus.Draft
                  ? "pointer-events-auto! opacity-50 cursor-not-allowed!"
                  : "cursor-pointer",
              )}
              onClick={(e) => {
                e.stopPropagation();
                if (post.status !== AishaSchedulerStatus.Draft) return;
                onEdit?.();
              }}
            >
              Edit
            </DropdownMenuItem>
            {post.status === AishaSchedulerStatus.Published && onPublishAgain && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onPublishAgain?.();
                }}
                className="cursor-pointer"
              >
                Publish Again
              </DropdownMenuItem>
            )}
            {post.status === AishaSchedulerStatus.Published && onScheduleAgain && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onScheduleAgain?.();
                }}
                className="cursor-pointer"
              >
                Schedule Again
              </DropdownMenuItem>
            )}
            {showDelete && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.();
                }}
              >
                Delete
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <SheetClose asChild>
          <button
            type="button"
            aria-label="Close"
            data-testid="detail-sheet-close"
            className="h-10 w-10 rounded-full bg-white dark:bg-accent flex items-center justify-center transition-colors cursor-pointer text-muted-foreground hover:text-foreground hover:bg-gray-200 dark:hover:bg-muted/80"
          >
            <X className="h-5 w-5 cursor-pointer" />
          </button>
        </SheetClose>
      </div>
    </div>
  );
}
