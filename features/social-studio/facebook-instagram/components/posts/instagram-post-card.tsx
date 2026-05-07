"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Send, Bookmark } from "lucide-react";
import { InstagramPost } from "@/features/social/collected-posts/types";
import { formatDistanceToNow } from "date-fns";
import InstagramLogo from "@/assets/logos/instagram";
import ExternalLinkModal from "./external-link-modal";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import InstagramVideoEmbed from "./instagram-video-embed";
import CollectedPostCommentsDialog from "./collected-post-comments-dialog";

interface InstagramPostCardProps {
  isLoading?: boolean;
  post: InstagramPost;
  username?: string;
}

export default function InstagramPostCard({
  post,
  isLoading,
  username = "username",
}: InstagramPostCardProps) {
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Format timestamp
  const getTimeDisplay = () => {
    try {
      return formatDistanceToNow(new Date(post.timestamp), { addSuffix: true });
    } catch {
      return "Unknown time";
    }
  };

  // Parse hashtags from caption
  const renderCaption = () => {
    if (!post.caption) return null;

    // Split caption into parts and highlight hashtags
    const parts = post.caption.split(/(#\w+)/g);
    return parts.map((part, index) => {
      if (part.startsWith("#")) {
        return (
          <span key={index} className="text-blue-600 dark:text-blue-400">
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  // Get username without @
  const displayUsername = username.startsWith("@")
    ? username.slice(1)
    : username;
  const userInitial = displayUsername.charAt(0).toUpperCase();

  if (isLoading) {
    return (
      <Card className="w-full max-h-[95vh] flex flex-col overflow-hidden bg-white dark:bg-gray-950">
        {/* Header */}
        <div className="flex items-center gap-3 p-3 border-b flex-shrink-0">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-4 w-24" />
        </div>

        {/* Image */}
        <Skeleton className="w-full aspect-square max-h-[50vh] flex-shrink-0" />

        {/* Actions */}
        <div className="p-3 space-y-3 flex-1 overflow-y-auto min-h-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Skeleton className="h-6 w-6" />
              <Skeleton className="h-6 w-6" />
              <Skeleton className="h-6 w-6" />
            </div>
            <Skeleton className="h-6 w-6" />
          </div>

          {/* Caption */}
          <div className="space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-3/4" />
          </div>

          {/* Timestamp */}
          <Skeleton className="h-3 w-20" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full max-h-[95vh] flex flex-col overflow-hidden bg-white dark:bg-gray-950">
      {/* Instagram Header */}
      <div className="flex items-center justify-between p-3 border-b flex-shrink-0">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-xs">
              {userInitial}
            </AvatarFallback>
          </Avatar>
          <p className="font-semibold text-sm">{displayUsername}</p>
        </div>
      </div>

      {/* Instagram Image/Video */}
      <div className="relative w-full">
        <div className="bg-gray-100 dark:bg-gray-900 max-h-[50vh]">
          {post.mediaType === "IMAGE" || post.mediaType === "CAROUSEL_ALBUM" ? (
            !imageError ? (
              <Image
                src={post.mediaUrl}
                alt={post.caption || "Instagram post"}
                width={0}
                height={0}
                sizes="100vw"
                className="w-full max-h-[50vh] object-contain"
                unoptimized={true}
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
                    href={post.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    View on Instagram
                  </a>
                </p>
              </div>
            )
          ) : post.mediaType === "VIDEO" ? (
            <InstagramVideoEmbed
              permalink={post.permalink}
              mediaUrl={post.mediaUrl}
              className="aspect-square max-h-[50vh]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <InstagramLogo className="w-16 h-16 text-gray-400" />
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-3 space-y-2 flex-1 min-h-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              disabled
            >
              <Heart className="h-6 w-6" />
            </Button>
            <CollectedPostCommentsDialog
              platform="instagram"
              renderCaption={renderCaption()}
              getTimeDisplay={getTimeDisplay()}
              displayUsername={displayUsername}
              userInitial={userInitial}
              mediaUrl={post?.mediaUrl}
              mediaType={post?.mediaType}
              permalink={post?.permalink}
              caption={post?.caption}
              postId={post?.instagramPostDataId}
            >
              <Button
                variant="ghost"
                size="sm"
                className="flex-1 gap-2 text-muted-dd hover:text-foreground"
                // disabled={post.status !== PostStatus.Published}
              >
                <MessageCircle className="h-4 w-4" />
              </Button>
            </CollectedPostCommentsDialog>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              disabled
            >
              <Send className="h-6 w-6" />
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            disabled
          >
            <Bookmark className="h-6 w-6" />
          </Button>
        </div>

        {/* Caption */}
        {post.caption && (
          <div className="space-y-1">
            <p className="text-sm">
              <span className="font-semibold mr-2">{displayUsername}</span>
              {renderCaption()}
            </p>
          </div>
        )}

        {/* Timestamp */}
        <p className="text-xs text-muted-foreground uppercase">
          {getTimeDisplay()}
        </p>
      </div>

      {/* External Link Modal for Videos */}
      <ExternalLinkModal
        isOpen={showVideoModal}
        onClose={() => setShowVideoModal(false)}
        onConfirm={() => {
          window.open(post.permalink, "_blank");
          setShowVideoModal(false);
        }}
        platform="instagram"
      />
    </Card>
  );
}
