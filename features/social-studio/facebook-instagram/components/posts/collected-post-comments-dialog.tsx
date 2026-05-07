"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  Bot,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogClose,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { VisuallyHidden } from "react-aria-components";
import InstagramVideoEmbed from "@/features/social-studio/facebook-instagram/components/posts/instagram-video-embed";
import InstagramLogo from "@/assets/logos/instagram";
import { useInstagramComments } from "@/features/social/collected-posts";

interface CollectedPostCommentsDialogProps {
  children: React.ReactNode;
  renderCaption: React.ReactNode;
  getTimeDisplay: string | null;
  displayUsername: string | undefined;
  userInitial: string | undefined;
  mediaUrl: string;
  mediaType?: string;
  permalink?: string;
  caption?: string | null;
  postId: number;
  platform: string;
}

export default function CollectedPostCommentsDialog({
  children,
  renderCaption,
  getTimeDisplay,
  displayUsername,
  userInitial,
  mediaUrl,
  mediaType,
  permalink,
  caption,
  postId,
  platform,
}: CollectedPostCommentsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [imageError, setImageError] = useState(false);

  const {
    data: comments,
    isLoading,
    isError,
  } = useInstagramComments({
    instagramPostDataId: platform === "instagram" ? postId : null,
    enabled: platform === "instagram",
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

  // Handle potentially undefined values by providing fallback defaults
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
        <DialogTitle>Instagram post dialog</DialogTitle>
      </VisuallyHidden>

      <DialogContent className="border-0 flex flex-row gap-0 p-0 max-w-[90vw] w-full sm:max-w-6xl h-[95vh] sm:max-h-[min(90vh,640px)] bg-black overflow-hidden">
        {/* Left Side - Image (hidden on mobile) */}
        <div className="hidden sm:flex flex-1 bg-black items-center justify-center relative min-w-0">
          {mediaType === "VIDEO" ? (
            <InstagramVideoEmbed
              permalink={permalink}
              mediaUrl={mediaUrl}
              className="aspect-square max-h-[50vh]"
            />
          ) : !imageError ? (
            <Image
              src={mediaUrl}
              alt={caption || "Instagram post"}
              width={0}
              height={0}
              sizes="100vw"
              className="w-full object-contain"
              unoptimized
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full aspect-square max-h-[50vh] flex flex-col items-center justify-center p-8 bg-gray-100 dark:bg-gray-900">
              <div className="w-20 h-20 mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <InstagramLogo className="w-12 h-12 text-white" />
              </div>

              <p className="text-sm text-muted-foreground text-center">
                Image unavailable
              </p>

              <p className="text-xs text-muted-foreground text-center mt-1">
                <a
                  href={permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline"
                >
                  View on Instagram
                </a>
              </p>
            </div>
          )}
        </div>

        {/* Right Side - Details (full width on mobile) */}
        <div className="w-full sm:w-[400px] bg-white dark:bg-neutral-900 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center gap-3">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm font-semibold">
                  {userInitial || "?"}
                </AvatarFallback>
              </Avatar>
              <span className="font-semibold text-sm text-neutral-900 dark:text-neutral-100">
                {displayUsername || "Unknown User"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <DialogClose asChild></DialogClose>
            </div>
          </div>

          {/* Comments Section - Scrollable */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Caption */}
            {renderCaption && (
              <div className="flex gap-3">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm font-semibold">
                    {userInitial || "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm text-neutral-900 dark:text-neutral-100">
                    <span className="font-semibold mr-2">
                      {displayUsername || "Unknown User"}
                    </span>
                    {renderCaption}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    {getTimeDisplay}
                  </p>
                </div>
              </div>
            )}

            {/* Comments */}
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
                <div key={comment.commentId} className="space-y-3">
                  {/* User Comment */}
                  <div className="flex gap-3">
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
                          {formatCommentTime(comment?.timestamp)}
                        </span>
                      </div>
                    </div>
                    <button className="p-1">
                      <Heart className="w-4 h-4 text-neutral-400" />
                    </button>
                  </div>
                </div>
              ))}
          </div>

          {/* Actions Section */}
          <div className="border-t border-neutral-200 dark:border-neutral-800">
            {/* Action Buttons */}
            <div className="flex items-center justify-between p-3">
              <div className="flex items-center gap-4">
                <button className="hover:text-neutral-600 dark:hover:text-neutral-400 transition-colors">
                  <Heart
                    className={`w-6 h-6 ${
                      liked ? "fill-red-500 text-red-500" : ""
                    }`}
                  />
                </button>
                <button className="hover:text-neutral-600 dark:hover:text-neutral-400">
                  <MessageCircle className="w-6 h-6" />
                </button>
                <button className="hover:text-neutral-600 dark:hover:text-neutral-400">
                  <Send className="w-6 h-6" />
                </button>
              </div>
              <button className="hover:text-neutral-600 dark:hover:text-neutral-400">
                <Bookmark className="w-6 h-6" />
              </button>
            </div>

            {/* Likes Count */}
            {likeCount > 0 && (
              <div className="px-4 pb-2">
                <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  {likeCount.toLocaleString()} likes
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
