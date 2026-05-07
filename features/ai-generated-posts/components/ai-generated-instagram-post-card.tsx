"use client";

import { format, formatDistanceToNow } from "date-fns";
import { Bookmark, Edit, Heart, MessageCircle, Send, SendHorizonal, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import noImagePlaceholder from "@/assets/images/no-image-placeholder.webp";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AiGeneratedPost, PostStatus } from "@/features/ai-generated-posts/types";
import type { GeneratorIds } from "@/features/user-comments/types";
import { SentimentAnalysisHeader } from "@/features/users/components/sentiment";
import { parseSentimentAnalysis } from "@/features/users/utils/sentiment-helpers";
import { ensureUtcTimestamp } from "@/utils/date";
import InstagramPostDialog from "./instagram-comments-dialog";
import PostStatusBadge from "./post-status-badge";

interface AiGeneratedInstagramPostCardProps {
  post: AiGeneratedPost;
  username?: string;
  profilePicUrl?: string;
  onEdit?: (post: AiGeneratedPost) => void;
  onDelete?: (postId: number) => void;
  onPublishNow?: (postId: number) => void;
}

export default function AiGeneratedInstagramPostCard({
  post,
  username = "",
  profilePicUrl,
  onEdit,
  onDelete,
  onPublishNow,
}: AiGeneratedInstagramPostCardProps) {
  const [imageError, setImageError] = useState(false);

  // Parse media URLs from JSON
  const getMediaUrl = () => {
    try {
      if (post.mediaUrlsJson && post.mediaUrlsJson !== "string") {
        const media = JSON.parse(post.mediaUrlsJson);
        if (Array.isArray(media) && media.length > 0) {
          return media[0];
        } else if (typeof media === "string") {
          return media;
        }
      }
    } catch {
      // If parsing fails, treat it as a direct URL
      if (post.mediaUrlsJson && post.mediaUrlsJson !== "string") {
        return post.mediaUrlsJson;
      }
    }
    return null;
  };

  const mediaUrl = getMediaUrl();
  const displayUsername = username.startsWith("@") ? username.slice(1) : username;
  const userInitial = displayUsername.charAt(0).toUpperCase();

  // Parse sentiment analysis
  const sentimentAnalysis = parseSentimentAnalysis(post.sentimentAnalysisJson);

  // Format timestamp - same as original InstagramPostCard
  const getTimeDisplay = () => {
    try {
      const publishDate = new Date(ensureUtcTimestamp(post.publishAtUtc));
      const now = new Date();

      // If published, show relative time
      if (post.status === PostStatus.Published && post.publishedOnUtc) {
        return formatDistanceToNow(new Date(ensureUtcTimestamp(post.publishedOnUtc)), {
          addSuffix: true,
        });
      }

      // If scheduled for future
      if (publishDate > now) {
        return `Scheduled for ${format(publishDate, "MMM dd 'at' h:mm a")}`;
      }

      // Default to relative time if in past
      return formatDistanceToNow(publishDate, { addSuffix: true });
    } catch {
      return "Unknown time";
    }
  };

  // Parse hashtags from content
  const renderCaption = () => {
    if (!post.content) return null;

    const parts = post.content.split(/(#\w+)/g);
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

  // Check if post is editable
  const isEditable = post.status === PostStatus.Scheduled || post.status === PostStatus.Draft;

  return (
    <Card className="w-full overflow-hidden bg-white/45 dark:bg-gray-950">
      {/* Instagram Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={profilePicUrl} alt={displayUsername} />
            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-xs">
              {userInitial}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-semibold text-sm">{displayUsername}</p>
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-xs text-muted-foreground">{getTimeDisplay()}</p>
              {(post.status === PostStatus.Scheduled || post.status === PostStatus.Draft) && onPublishNow && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs bg-gradient-to-r from-pink-600 to-purple-600 text-white hover:from-pink-700 hover:to-purple-700 hover:text-white w-fit"
                  onClick={() => onPublishNow(post.aiGeneratedPostId)}
                >
                  <SendHorizonal className="h-3 w-3 mr-1" />
                  Publish Now
                </Button>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <PostStatusBadge status={post.status} size="sm" />
          {isEditable && (
            <>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit?.(post)}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => onDelete?.(post.aiGeneratedPostId)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Sentiment Analysis Header - Top Position */}
      {sentimentAnalysis && (
        <div className="px-3 pb-3">
          <SentimentAnalysisHeader sentimentData={sentimentAnalysis} />
        </div>
      )}

      {/* Instagram Image */}
      <div className="relative w-full">
        <div className="bg-gray-100 dark:bg-gray-900">
          {mediaUrl && !imageError ? (
            <Image
              src={mediaUrl}
              alt={post.content || "Instagram post"}
              width={0}
              height={0}
              sizes="100vw"
              className="w-full h-auto object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <Image
              src={noImagePlaceholder}
              alt="Placeholder image"
              width={600}
              height={400}
              className="w-full h-auto object-cover"
            />
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-3 space-y-2">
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
            <InstagramPostDialog
              renderCaption={renderCaption()}
              getTimeDisplay={getTimeDisplay()}
              displayUsername={displayUsername}
              userInitial={userInitial}
              mediaUrl={mediaUrl}
              generatorIds={
                {
                  aiGeneratedPostId: post.aiGeneratedPostId,
                  customPostGeneratorId: null,
                  customImageGeneratorId: null,
                  customReelGeneratorId: null,
                } as GeneratorIds
              }
            >
              <Button
                variant="ghost"
                size="sm"
                className={`flex-1 gap-2 ${
                  post.criticalCommentCount > 0
                    ? "text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                disabled={post.status !== PostStatus.Published}
              >
                <MessageCircle className="h-4 w-4" />
                {post.commentCount > 0 && <span className="text-xs">({post.commentCount})</span>}
                {post.criticalCommentCount > 0 && (
                  <span className="px-1.5 py-0.5 text-xs bg-red-500 text-white rounded-full">
                    {post.criticalCommentCount}
                  </span>
                )}
              </Button>
            </InstagramPostDialog>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              disabled
            >
              <Send className="h-6 w-6" />
            </Button>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" disabled>
            <Bookmark className="h-6 w-6" />
          </Button>
        </div>

        {/* Caption */}
        {post.content && (
          <div className="space-y-1">
            <p className="text-sm">
              <span className="font-semibold mr-2">{displayUsername}</span>
              {renderCaption()}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
