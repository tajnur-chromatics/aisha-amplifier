"use client";

import { format, formatDistanceToNow } from "date-fns";
import { Edit, MessageCircle, SendHorizonal, Share2, ThumbsUp, Trash2 } from "lucide-react";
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
import FacebookCommentsDialog from "./facebook-comments-dialog";
import PostStatusBadge from "./post-status-badge";

interface AiGeneratedFacebookPostCardProps {
  post: AiGeneratedPost;
  pageName?: string;
  pageProfilePicUrl?: string;
  onEdit?: (post: AiGeneratedPost) => void;
  onDelete?: (postId: number) => void;
  onPublishNow?: (postId: number) => void;
}

export default function AiGeneratedFacebookPostCard({
  post,
  pageName = "",
  pageProfilePicUrl,
  onEdit,
  onDelete,
  onPublishNow,
}: AiGeneratedFacebookPostCardProps) {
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
  const pageInitial = pageName?.charAt(0)?.toUpperCase() || "P";

  // Parse sentiment analysis
  const sentimentAnalysis = parseSentimentAnalysis(post.sentimentAnalysisJson);

  // Handle message display - truncate if too long
  const getMessage = () => {
    if (!post.content) return null;

    // For photo/video posts with long captions, we might want to truncate
    const maxLength = 500;
    if (post.content.length > maxLength) {
      return post.content.substring(0, maxLength) + "...";
    }
    return post.content;
  };

  // Format publish time - same logic as original FacebookPostCard
  const getTimeDisplay = () => {
    try {
      const publishDate = new Date(ensureUtcTimestamp(post.publishAtUtc));
      const now = new Date();

      // If the date is in the past and published, show relative time
      if (post.status === PostStatus.Published && post.publishedOnUtc) {
        const publishedDate = new Date(ensureUtcTimestamp(post.publishedOnUtc));
        if (publishedDate <= now) {
          return formatDistanceToNow(publishedDate, { addSuffix: true });
        }
      }

      // If scheduled for future, show absolute time
      if (publishDate > now) {
        return `Scheduled for ${format(publishDate, "MMM dd 'at' h:mm a")}`;
      }

      // Default format
      return format(publishDate, "MMM dd, yyyy h:mm a");
    } catch {
      return "Unknown time";
    }
  };

  // Check if post is editable (only scheduled posts can be edited)
  const isEditable = post.status === PostStatus.Scheduled || post.status === PostStatus.Draft;

  return (
    <Card className="w-full overflow-hidden rounded-2xl bg-white/40 dark:bg-white/20">
      {/* Post Header */}
      <div className="py-5 px-4">
        <div className="flex items-start justify-between gap-4">
          {/* LEFT COLUMN: Avatar + Page Info */}
          <div className="flex items-start gap-[0.9375rem]">
            <Avatar className="w-11 h-11">
              <AvatarImage src={pageProfilePicUrl} alt={pageName} />
              <AvatarFallback className="bg-white/20 text-foreground shadow-sm">{pageInitial}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <p className="text-base font-normal leading-none text-foreground">{pageName}</p>
              <p className="text-xs font-normal leading-tight text-muted-foreground">{getTimeDisplay()}</p>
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

          {/* RIGHT COLUMN: Status Badge + Actions */}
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
      </div>

      {/* Sentiment Analysis Header - Top Position */}
      {sentimentAnalysis && (
        <div className="px-4 pb-3">
          <SentimentAnalysisHeader sentimentData={sentimentAnalysis} />
        </div>
      )}
      {/* Post Content */}
      {getMessage() && (
        <div className="px-4 pb-3">
          <p className="whitespace-pre-wrap text-sm font-normal leading-[1.3] tracking-normal text-foreground">
            {getMessage()}
          </p>
        </div>
      )}
      {/* Media Content */}
      {mediaUrl && !imageError ? (
        <div className="relative w-full px-4 pb-3">
          <div className="relative w-full h-[24.375rem] overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
            <Image
              src={mediaUrl}
              alt="Post image"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 506px"
              className="object-cover rounded-lg"
              onError={() => setImageError(true)}
              priority={false}
              quality={85}
            />
          </div>
        </div>
      ) : mediaUrl === null && !imageError ? (
        <div className="px-4 pb-3">
          <div className="flex items-center justify-center w-full h-[24.375rem] rounded-lg bg-gray-100 dark:bg-neutral-950 text-neutral-500 italic text-sm">
            No image for this post.
          </div>
        </div>
      ) : (
        <div className="relative w-full px-4 pb-3">
          <div className="relative w-full h-[24.375rem] overflow-hidden rounded-lg">
            <Image src={noImagePlaceholder} alt="Placeholder image" fill className="object-cover rounded-lg" />
          </div>
        </div>
      )}
      {/* Action Buttons (Preview) */}
      <div className="px-4 pb-5 space-y-3">
        <div className="flex items-center justify-between gap-3 py-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            className="h-[1.75rem] px-[0.875rem] gap-[0.375rem] rounded-full bg-white/30 dark:bg-white/20 text-sm font-normal text-muted-foreground hover:text-foreground hover:bg-white/40 dark:hover:bg-white/30 transition-all"
            disabled
          >
            <ThumbsUp className="h-4 w-4" />
            Like
          </Button>
          <FacebookCommentsDialog
            getMessage={getMessage()}
            getTimeDisplay={getTimeDisplay()}
            pageName={pageName}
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
              className={`h-[1.75rem] px-[0.875rem] gap-[0.375rem] rounded-full text-sm font-normal transition-all ${
                post.criticalCommentCount > 0
                  ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50"
                  : "bg-white/30 dark:bg-white/20 text-muted-foreground hover:text-foreground hover:bg-white/40 dark:hover:bg-white/30"
              }`}
              disabled={post.status !== PostStatus.Published}
            >
              <MessageCircle className="h-4 w-4" />
              {post.commentCount > 0 ? `Comment (${post.commentCount})` : "Comment"}
              {post.criticalCommentCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-xs bg-red-500 text-white rounded-full">
                  {post.criticalCommentCount}
                </span>
              )}
            </Button>
          </FacebookCommentsDialog>
          <Button
            variant="ghost"
            size="sm"
            className="h-[1.75rem] px-[0.875rem] gap-[0.375rem] rounded-full bg-white/30 dark:bg-white/20 text-sm font-normal text-muted-foreground hover:text-foreground hover:bg-white/40 dark:hover:bg-white/30 transition-all"
            disabled
          >
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>
      </div>
    </Card>
  );
}
