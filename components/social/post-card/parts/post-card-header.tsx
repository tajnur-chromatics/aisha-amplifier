"use client";

import { PostCardHeaderProps } from "../types";
import { usePostCard } from "../post-card-context";
import { PostCardAvatar } from "./post-card-avatar";
import { PostCardStatusBadge } from "./post-card-status-badge";
import { PostCardMenu } from "./post-card-menu";
import { getTimeDisplay } from "../utils/time-display";
import { cn } from "@/lib/utils";

export function PostCardHeader({
  showMenu = true,
  className,
}: PostCardHeaderProps) {
  const { post } = usePostCard();

  const timeDisplay = getTimeDisplay({
    status: post.status,
    scheduledAt: post.scheduledAt,
    publishedAt: post.publishedAt,
    createdAt: post.createdAt,
  });

  return (
    <div className={cn("py-4 px-4", className)}>
      <div className="flex items-start justify-between gap-4">
        {/* Left: Avatar + Account Info */}
        <div className="flex items-start gap-3">
          <PostCardAvatar showPlatformBadge />

          <div className="flex flex-col gap-1 min-w-0">
            <p className="text-base font-medium leading-none text-foreground truncate">
              {post.accountName}
            </p>
            <p className="text-xs font-normal leading-tight text-muted-foreground">
              {timeDisplay}
            </p>
          </div>
        </div>

        {/* Right: Status Badge + Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <PostCardStatusBadge size="sm" />
          {showMenu && <PostCardMenu />}
        </div>
      </div>
    </div>
  );
}
