"use client";

import TikTokLogo from "@/assets/logos/tiktok";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useTikTokComments } from "@/features/social/collected-posts/hooks/use-tiktok-comments";
import { Heart, Loader2 } from "lucide-react";
import { useState } from "react";
import { VisuallyHidden } from "react-aria-components";

interface CollectedPostTikTokCommentsDialogProps {
  children: React.ReactNode;
  postId: number;
  title: string;
  description: string;
  videoUrl?: string;
  shareUrl: string;
  displayName: string;
  avatarUrl?: string;
  createTime: string;
}

export default function CollectedPostTikTokCommentsDialog({
  children,
  postId,
  title,
  description,
  videoUrl,
  shareUrl,
  displayName,
  avatarUrl,
  createTime,
}: CollectedPostTikTokCommentsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Remove autoplay from TikTok embed URL
  const getEmbedUrl = (url: string | undefined): string | undefined => {
    if (!url) return undefined;
    try {
      const parsed = new URL(url);
      parsed.searchParams.set("autoplay", "0");
      parsed.searchParams.delete("loop");
      return parsed.toString();
    } catch {
      return url;
    }
  };

  const {
    data: comments,
    isLoading,
    isError,
  } = useTikTokComments({
    tikTokPostDataId: postId,
    enabled: isOpen,
  });

  const formatCommentTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

      if (diffInHours < 24) {
        return `${Math.floor(diffInHours)}h`;
      } else if (diffInHours < 168) {
        return `${Math.floor(diffInHours / 24)}d`;
      } else {
        return `${Math.floor(diffInHours / 168)}w`;
      }
    } catch {
      return "Unknown";
    }
  };

  const getInitials = (name: string | null) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <VisuallyHidden>
        <DialogTitle>TikTok post dialog</DialogTitle>
      </VisuallyHidden>

      <DialogContent className="border-0 flex flex-row gap-0 p-0 max-w-[90vw] w-full sm:max-w-4xl h-[95vh] sm:max-h-[min(90vh,640px)] bg-black overflow-hidden">
        {/* Left Side - Video Player (TikTok vertical style) */}
        <div className="hidden w-[350px] bg-black md:flex items-center justify-center relative">
          {videoUrl ? (
            <iframe
              src={getEmbedUrl(videoUrl)}
              className="w-full h-full"
              allowFullScreen
              allow="encrypted-media"
              style={{ border: "none" }}
              title={title || "TikTok video"}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gray-900">
              <TikTokLogo className="w-16 h-16 text-white mb-4" />
              <p className="text-sm text-gray-400 text-center">
                Video unavailable
              </p>
              {shareUrl && (
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-cyan-400 hover:underline mt-2"
                >
                  View on TikTok
                </a>
              )}
            </div>
          )}
        </div>

        {/* Right Side - Details */}
        <div className="flex-1 bg-white dark:bg-neutral-900 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
                <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-pink-500 text-white text-sm font-semibold">
                  {getInitials(displayName)}
                </AvatarFallback>
              </Avatar>
              <div>
                <span className="font-semibold text-sm text-neutral-900 dark:text-neutral-100">
                  {displayName}
                </span>
                <p className="text-xs text-neutral-500">{createTime}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          {(title || description) && (
            <div className="p-4 border-b border-neutral-200 dark:border-neutral-800">
              {title && (
                <p className="font-semibold text-sm text-neutral-900 dark:text-neutral-100 mb-1">
                  {title}
                </p>
              )}
              {description && (
                <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">
                  {description}
                </p>
              )}
            </div>
          )}

          {/* Comments Section - Scrollable */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-neutral-500" />
              </div>
            )}

            {isError && (
              <div className="text-center py-8 text-neutral-500 dark:text-neutral-400 text-sm">
                Failed to load comments. Please try again.
              </div>
            )}

            {!isLoading && !isError && comments?.length === 0 && (
              <div className="text-center py-8 text-neutral-500 dark:text-neutral-400 text-sm">
                No comments yet.
              </div>
            )}

            {!isLoading &&
              !isError &&
              comments?.map((comment) => (
                <div key={comment.commentId} className="flex gap-3">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-neutral-300 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-sm font-semibold">
                      {getInitials(comment?.commenterUsername)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm text-neutral-900 dark:text-neutral-100">
                      <span className="font-semibold mr-2">
                        {comment?.commenterUsername}
                      </span>
                      {comment?.commentData}
                    </p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        {formatCommentTime(comment?.commentedOn)}
                      </span>
                    </div>
                  </div>
                  <button className="p-1">
                    <Heart className="w-4 h-4 text-neutral-400" />
                  </button>
                </div>
              ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
