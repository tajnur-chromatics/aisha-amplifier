"use client";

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
import { formatDistanceToNow } from "date-fns";
import {
  Eye,
  Play,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { CommentWithPost } from "../../types/aisha-comment-types";

interface TiktokPostCardProps {
  comment: CommentWithPost;
  displayName?: string;
  avatarUrl?: string;
}

export function TiktokPostCard({
  comment,
  displayName = "",
  avatarUrl,
}: TiktokPostCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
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

  const getTimeDisplay = () => {
    try {
      const postDate = new Date(comment.commentedOnUtc);
      return formatDistanceToNow(postDate, { addSuffix: true });
    } catch {
      return "Unknown time";
    }
  };

  return (
    <Card className="w-full overflow-hidden rounded-2xl bg-card border-0">
      {/* TikTok Header */}
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 ring-2 ring-pink-500/50">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
            <AvatarFallback className="bg-linear-to-br from-cyan-500 to-pink-500 text-white font-semibold">
              {userInitial}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-foreground">
                {displayName}
              </p>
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
            disabled={!isValidTikTokUrl(comment.postPlatformLink)}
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
        <div className="relative w-full aspect-9/16 max-h-[500px] overflow-hidden rounded-xl bg-gray-900">
          {isPlaying && comment.postPlatformLink ? (
            <iframe
              src={comment.postPlatformLink}
              className="absolute inset-0 w-full h-full"
              allowFullScreen
              allow="autoplay; encrypted-media"
              style={{ border: "none" }}
              title="TikTok video"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                if (comment.postPlatformLink) {
                  setIsPlaying(true);
                }
              }}
              className="block relative w-full h-full group cursor-pointer"
              aria-label="Play TikTok video"
            >
              {!imageError && comment.commentImageUrl ? (
                <Image
                  src={comment.commentImageUrl}
                  alt="TikTok video"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                  className="object-cover transition-transform group-hover:scale-105"
                  onError={() => setImageError(true)}
                  priority={false}
                  quality={85}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-gray-800 to-gray-900">
                  <TikTokLogo className="w-12 h-12 text-white/50 mb-2" />
                  <span className="text-xs text-white/50">
                    Video thumbnail unavailable
                  </span>
                </div>
              )}

              {/* Play button overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Play className="w-8 h-8 text-white fill-white" />
                </div>
              </div>

              {/* TikTok watermark style */}
              <div className="absolute bottom-3 right-3">
                <TikTokLogo className="w-6 h-6 text-white/70" />
              </div>
            </button>
          )}
        </div>
      </div>

      <AlertDialog
        open={showExternalLinkDialog}
        onOpenChange={setShowExternalLinkDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>View on TikTok</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to leave this platform and view this post on TikTok.
              Do you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            {isValidTikTokUrl(comment.postPlatformLink) && (
              <AlertDialogAction asChild>
                <a
                  href={comment.postPlatformLink!}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Continue to TikTok
                </a>
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
};