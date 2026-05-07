"use client";

import { formatDistanceToNow } from "date-fns";
import { Bookmark, Eye, Heart, MessageCircle, Play, Share2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

import TikTokLogo from "@/assets/logos/tiktok";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TikTokPost } from "@/features/social/collected-posts/types";
import KnowledgeBankPostDeleteModal from "../../knowledge-bank/components/knowledge-bank-post-delete-modal";
import { TrainingStatusBadge } from "../../knowledge-bank/components/training-status-badge";
import CollectedPostTikTokCommentsDialog from "./collected-post-tiktok-comments-dialog";

interface KnowledgeBankTikTokPostCardProps {
  post: TikTokPost;
  displayName?: string;
  avatarUrl?: string;
}

export default function KnowledgeBankTikTokPostCard({
  post,
  displayName = "",
  avatarUrl,
}: KnowledgeBankTikTokPostCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState<TikTokPost | null>(null);
  const [showExternalLinkDialog, setShowExternalLinkDialog] = useState(false);

  const userInitial = displayName.charAt(0).toUpperCase() || "T";

  const isValidTikTokUrl = (url: string | null | undefined): boolean => {
    if (!url) return false;
    try {
      const parsed = new URL(url);
      return parsed.hostname.endsWith("tiktok.com");
    } catch {
      return false;
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getTimeDisplay = () => {
    try {
      const postDate = new Date(post.createTime);
      return formatDistanceToNow(postDate, { addSuffix: true });
    } catch {
      return "Unknown time";
    }
  };

  const renderDescription = () => {
    if (!post.description) return null;

    const parts = post.description.split(/(#\w+)/g);
    return parts.map((part, index) => {
      if (part.startsWith("#")) {
        return (
          <span key={index} className="text-cyan-500 dark:text-cyan-400">
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <Card className="w-full overflow-hidden rounded-2xl bg-card border-0 relative">
      {post.isTrainingEligible && <TrainingStatusBadge isTrained={post.isTrained} />}
      {/* TikTok Header */}
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 ring-2 ring-pink-500/50">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
            <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-pink-500 text-white font-semibold">
              {userInitial}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-foreground">{displayName}</p>
            </div>
            <p className="text-xs text-muted-foreground">{getTimeDisplay()}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => setShowExternalLinkDialog(true)}
            disabled={!isValidTikTokUrl(post.shareUrl)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            //   onClick={() => setShowDeleteModal(post)}
            onClick={() => toast.info("Delete feature is coming soon...")}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Video Thumbnail / Embedded Player - TikTok vertical style */}
      <div className="relative w-full px-2 pb-2">
        <div className="relative w-full aspect-[9/16] max-h-[500px] overflow-hidden rounded-xl bg-gray-900">
          {isPlaying && post.videoUrl ? (
            <iframe
              src={post.videoUrl}
              className="absolute inset-0 w-full h-full"
              allowFullScreen
              allow="autoplay; encrypted-media"
              style={{ border: "none" }}
              title={post.title || "TikTok video"}
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                if (post.videoUrl) {
                  setIsPlaying(true);
                }
              }}
              className="block relative w-full h-full group cursor-pointer"
              aria-label="Play TikTok video"
            >
              {!imageError && post.coverImageUrl ? (
                <Image
                  src={post.coverImageUrl}
                  alt={post.title || "TikTok video"}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                  className="object-cover transition-transform group-hover:scale-105"
                  onError={() => setImageError(true)}
                  priority={false}
                  quality={85}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                  <TikTokLogo className="w-12 h-12 text-white/50 mb-2" />
                  <span className="text-xs text-white/50">Video thumbnail unavailable</span>
                </div>
              )}

              {/* Play button overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Play className="w-8 h-8 text-white fill-white" />
                </div>
              </div>

              {/* Duration badge */}
              {post.duration != null && (
                <div className="absolute bottom-3 left-3 px-2 py-1 bg-black/70 rounded-md text-white text-xs font-medium">
                  {formatDuration(post.duration)}
                </div>
              )}

              {/* TikTok watermark style */}
              <div className="absolute bottom-3 right-3">
                <TikTokLogo className="w-6 h-6 text-white/70" />
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Action Buttons - TikTok style (vertical on right in real app, horizontal here) */}
      <div className="px-3 pb-2 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-pink-500" disabled>
              <Heart className="h-5 w-5" />
            </Button>
            <CollectedPostTikTokCommentsDialog
              postId={post.tikTokPostDataId}
              title={post.title}
              description={post.description}
              videoUrl={post.videoUrl}
              shareUrl={post.shareUrl}
              displayName={displayName}
              avatarUrl={avatarUrl}
              createTime={getTimeDisplay()}
            >
              <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-foreground">
                <MessageCircle className="h-5 w-5" />
              </Button>
            </CollectedPostTikTokCommentsDialog>
            <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-foreground" disabled>
              <Bookmark className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-muted-foreground hover:text-cyan-500"
              disabled={!post.shareUrl}
              onClick={() => {
                if (post.shareUrl) {
                  navigator.clipboard.writeText(post.shareUrl);
                  toast.success("Link copied to clipboard");
                }
              }}
            >
              <Share2 className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Title & Description */}
        {(post.title || post.description) && (
          <div className="text-sm leading-relaxed">
            {post.title && <p className="font-semibold text-foreground mb-1">{post.title}</p>}
            {post.description && (
              <p className="text-foreground/90 whitespace-pre-wrap line-clamp-3">{renderDescription()}</p>
            )}
          </div>
        )}
      </div>

      <KnowledgeBankPostDeleteModal
        post={{
          id: post.tikTokPostDataId,
          postType: "TikTokPost",
        }}
        open={!!showDeleteModal}
        onOpenChange={() => setShowDeleteModal(null)}
      />

      <AlertDialog open={showExternalLinkDialog} onOpenChange={setShowExternalLinkDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>View on TikTok</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to leave this platform and view this post on TikTok. Do you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            {isValidTikTokUrl(post.shareUrl) && (
              <AlertDialogAction asChild>
                <a href={post.shareUrl!} target="_blank" rel="noopener noreferrer">
                  Continue to TikTok
                </a>
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
