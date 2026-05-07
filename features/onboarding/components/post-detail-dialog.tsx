"use client";

import { ExternalLink, Image as ImageIcon, Play, X } from "lucide-react";
import { useState } from "react";
import noImagePlaceholder from "@/assets/images/no-image-placeholder.webp";
import FacebookColorfulIcon from "@/assets/logos/facebook-colorful";
import InstagramColorfulIcon from "@/assets/logos/instagram-colorful";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface PostDetailDialogPost {
  platform: string;
  content: string;
  mediaUrl: string;
  postedOn: string;
  permalink: string | null;
  type: string;
  accountName?: string;
}

interface PostDetailDialogProps {
  post: PostDetailDialogPost | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function DialogPlatformIcon({ platform }: { platform: string }) {
  const p = platform.toLowerCase();
  if (p.includes("instagram")) return <InstagramColorfulIcon width={20} height={20} />;
  if (p.includes("facebook")) return <FacebookColorfulIcon width={20} height={20} />;
  if (p.includes("tiktok")) return <Play className="w-5 h-5 text-black dark:text-gray-200" />;
  return <ImageIcon className="w-5 h-5 text-muted-foreground" />;
}

export function PostDetailDialog({ post, open, onOpenChange }: PostDetailDialogProps) {
  const [imageError, setImageError] = useState(false);

  if (!post) return null;

  const displayName = post.accountName || post.platform.charAt(0).toUpperCase() + post.platform.slice(1);

  const isVideo = post.type.toLowerCase().includes("video") || post.type.toLowerCase().includes("reel");
  const isText = post.type.toLowerCase() === "status";

  const mediaUrl = imageError ? noImagePlaceholder.src : post.mediaUrl;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md p-0 overflow-hidden gap-0 border-0 rounded-2xl shadow-2xl [&>button]:hidden"
        data-testid="post-detail-dialog"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            {/* Avatar with platform badge */}
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold text-sm">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white dark:bg-zinc-900 flex items-center justify-center shadow-sm border border-border">
                <DialogPlatformIcon platform={post.platform} />
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-tight truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground leading-tight">
                {new Date(post.postedOn).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {post.permalink && (
              <a
                href={post.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                data-testid="post-detail-view-original"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <button
              onClick={() => onOpenChange(false)}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
              data-testid="post-detail-close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isText ? (
          <>
            {/* Text Post Content */}
            <div className="relative w-full px-4 pb-4">
              <div className="relative w-full rounded-lg bg-muted/50 border border-border/50 p-6 max-h-[400px] overflow-y-auto">
                <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
                  {post.content || "No caption provided."}
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Media */}
            <div className="relative w-full px-4 pb-3">
              <div className={cn("relative w-full overflow-hidden rounded-lg bg-muted/50", "h-96")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mediaUrl}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mediaUrl}
                  alt={post.content || "Post media"}
                  className="relative w-full h-full object-contain"
                  onError={() => setImageError(true)}
                />
                {isVideo && !imageError && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <a
                      href={post.permalink || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-14 h-14 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm cursor-pointer"
                      data-testid="post-detail-view-original"
                    >
                      <Play className="w-7 h-7 text-white ml-0.5" fill="white" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Caption */}
            {post.content && (
              <div className="px-4 pb-4 max-h-[120px] overflow-y-auto">
                <p className="text-sm leading-relaxed text-foreground/90">{post.content}</p>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
