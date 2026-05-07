"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PostCardAvatarProps } from "../types";
import { usePostCard } from "../post-card-context";
import { cn } from "@/lib/utils";

export function PostCardAvatar({
  showPlatformBadge = true,
  className,
}: PostCardAvatarProps) {
  const { post, config } = usePostCard();
  const Logo = config.Logo;

  const initial = post.accountName?.charAt(0)?.toUpperCase() ?? "U";

  return (
    <div className={cn("relative", className)}>
      <Avatar className="w-11 h-11">
        {post.accountAvatar && (
          <AvatarImage src={post.accountAvatar} alt={post.accountName} />
        )}
        <AvatarFallback
          className={cn(
            "text-white text-sm font-medium",
            config.avatarClass
          )}
        >
          {initial}
        </AvatarFallback>
      </Avatar>

      {showPlatformBadge && (
        <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-background rounded-full p-0.5 border border-border flex items-center justify-center shadow-sm">
          <Logo className="w-full h-full" />
        </div>
      )}
    </div>
  );
}
