"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThumbsUp, MessageCircle, Share2 } from "lucide-react";
import {
  FacebookPost,
} from "@/features/social/collected-posts/types";
import { formatDistanceToNow, format } from "date-fns";
import PostComments from "./post-comments";
import ExternalLinkModal from "./external-link-modal";
import Image from "next/image";

interface FacebookPostCardProps {
  post: FacebookPost;
  pageName?: string;
}

export default function FacebookPostCard({
  post,
  pageName = "Page",
}: FacebookPostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);

  // Parse media metadata
  const parseMediaItems = () => {
    try {
      if (!post.mediaItemsMetaData || post.mediaItemsMetaData === "[]") {
        return [];
      }
      return JSON.parse(post.mediaItemsMetaData);
    } catch {
      return [];
    }
  };

  const mediaItems = parseMediaItems();
  const firstMedia = mediaItems[0];

  // Format timestamp
  const getTimeDisplay = () => {
    try {
      const postDate = new Date(post.createdTime);
      const now = new Date();

      // If the date is in the past, show relative time
      if (postDate <= now) {
        return formatDistanceToNow(postDate, { addSuffix: true });
      }

      // If scheduled for future, show absolute time
      return `Scheduled for: ${format(postDate, "MMM dd, yyyy h:mm a")}`;
    } catch {
      return "Unknown time";
    }
  };

  // Get page initial
  const pageInitial = pageName?.charAt(0)?.toUpperCase() || "P";

  // Handle message display - truncate if too long
  const getMessage = () => {
    if (!post.message) return null;

    // For photo/video posts with long captions, we might want to truncate
    const maxLength = 500;
    if (post.message.length > maxLength) {
      return post.message.substring(0, maxLength) + "...";
    }
    return post.message;
  };

  return (
    <Card className="w-full overflow-hidden">
      {/* Post Header */}
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-blue-500 text-white">
                {pageInitial}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{pageName}</p>
              <p className="text-sm text-muted-foreground">
                {getTimeDisplay()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Post Content */}
      <div className="px-4 pb-3">
        {getMessage() && (
          <p className="whitespace-pre-wrap text-sm">{getMessage()}</p>
        )}
      </div>

      {/* Media Content */}
      {post.type === "photo" && firstMedia && (
        <div className="relative w-full bg-gray-100 dark:bg-gray-800">
          <Image
            src={firstMedia.Source || post.fullPicture}
            alt={firstMedia.Description || "Post image"}
            width={0}
            height={0}
            sizes="100vw"
            className="w-full h-auto object-cover"
          />
        </div>
      )}

      {post.type === "video" && firstMedia && (
        <div
          className="relative w-full bg-gray-100 dark:bg-gray-800 cursor-pointer"
          onClick={() => setShowVideoModal(true)}
        >
          {post.fullPicture ? (
            <div className="relative">
              <Image
                src={post.fullPicture}
                alt="Video thumbnail"
                width={0}
                height={0}
                sizes="100vw"
                className="w-full h-[500px] object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors">
                <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                  <div className="w-0 h-0 border-l-[20px] border-l-gray-800 border-t-[12px] border-t-transparent border-b-[12px] border-b-transparent ml-1" />
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full h-[300px] bg-gray-200 dark:bg-gray-700 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
              <div className="text-center">
                <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center mx-auto mb-2">
                  <div className="w-0 h-0 border-l-[20px] border-l-gray-800 border-t-[12px] border-t-transparent border-b-[12px] border-b-transparent ml-1" />
                </div>
                <p className="text-muted-foreground">Click to watch video</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Engagement Section */}
      <div className="p-4 space-y-3">
        {/* Action Buttons */}
        <div className="flex items-center justify-between py-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 gap-2 text-muted-foreground hover:text-foreground"
            disabled
          >
            <ThumbsUp className="h-4 w-4" />
            Like
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 gap-2 text-muted-foreground hover:text-foreground"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageCircle className="h-4 w-4" />
            Comment
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 gap-2 text-muted-foreground hover:text-foreground"
            disabled
          >
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <PostComments
            platform="facebook"
            postId={post.facebookPostDataId}
            postType={post.type}
          />
        )}
      </div>

      {/* External Link Modal for Videos */}
      <ExternalLinkModal
        isOpen={showVideoModal}
        onClose={() => setShowVideoModal(false)}
        onConfirm={() => {
          window.open(post.permalinkUrl, "_blank");
          setShowVideoModal(false);
        }}
        platform="facebook"
      />
    </Card>
  );
}
