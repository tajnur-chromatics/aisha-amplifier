"use client";

import { ExternalLink, FileText, Heart, MessageCircle, Play, Share2, X } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useCallback, useMemo, useRef, useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { VideoPlayer } from "@/components/common/video-player/video-player";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { InfoPopover } from "@/features/brand-analytics/components/ui/info-popover";
import type { PlatformAnalytics, TopPost } from "@/features/brand-analytics/types/brand-analytics.types";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { formatCompactNumber } from "@/utils/format";

interface TopPostsSectionProps {
  platforms: PlatformAnalytics[];
}

interface PlatformGroup {
  platform: string;
  pageName: string;
  posts: TopPost[];
}

const PLATFORM_LOGOS: Record<string, React.FC<{ className?: string }>> = {
  facebook: FacebookLogo,
  instagram: InstagramLogo,
  tiktok: TikTokLogo,
};

function safeDateFormat(dateStr: string): string {
  const d = parseBackendTimestamp(dateStr);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Hover-to-play video thumbnail with muted autoplay on hover
function VideoThumbnail({ mediaUrl }: { mediaUrl: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);

  const handleMouseEnter = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, []);

  if (hasError) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-muted/80 to-muted gap-2">
        <div className="h-11 w-11 rounded-full bg-foreground/10 flex items-center justify-center ring-1 ring-foreground/5">
          <Play className="h-5 w-5 text-foreground/50 ml-0.5" />
        </div>
        <span className="text-[10px] text-muted-foreground/50 font-medium">Video preview unavailable</span>
      </div>
    );
  }

  return (
    <div className="absolute inset-0" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <video
        ref={videoRef}
        src={mediaUrl}
        className="w-full h-full object-cover"
        preload="metadata"
        playsInline
        muted
        loop
        onError={() => setHasError(true)}
      />
      {/* Play icon hint overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-100 group-hover:opacity-0 transition-opacity pointer-events-none">
        <div className="h-10 w-10 rounded-full bg-white/80 flex items-center justify-center shadow-md">
          <Play className="h-4.5 w-4.5 text-gray-900 fill-gray-900 ml-0.5" />
        </div>
      </div>
    </div>
  );
}

function PostThumbnail({
  mediaUrl,
  caption,
  mediaType,
  platform,
  rank,
  isTop,
}: {
  mediaUrl: string;
  caption: string;
  mediaType: string;
  platform: string;
  rank: number;
  isTop: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const PlatformLogo = PLATFORM_LOGOS[platform.toLowerCase()];
  const isVideo = mediaType === "VIDEO";
  const isText = !mediaUrl;

  return (
    <div className="relative aspect-video bg-muted overflow-hidden">
      {isText ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/60 gap-2">
          <FileText className="h-8 w-8 text-muted-foreground/25" />
          <span className="text-[10px] text-muted-foreground/40 font-medium">Text Post</span>
        </div>
      ) : isVideo ? (
        <VideoThumbnail mediaUrl={mediaUrl} />
      ) : (
        <>
          {!loaded && <Skeleton className="absolute inset-0 h-full w-full rounded-none" />}
          <Image
            src={mediaUrl}
            alt={caption?.slice(0, 50) || "Post"}
            fill
            className={cn(
              "object-cover transition-all duration-500 group-hover:scale-105",
              loaded ? "opacity-100" : "opacity-0",
            )}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onLoad={() => setLoaded(true)}
          />
        </>
      )}
      {/* Top-left: platform + media type */}
      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10 pointer-events-none">
        <div className="flex items-center gap-1 bg-black/70 text-white rounded-md px-2 py-1">
          {PlatformLogo && <PlatformLogo className="h-3.5 w-3.5" />}
        </div>
        <div className="bg-black/70 text-white text-[10px] font-medium rounded-md px-2 py-1 uppercase tracking-wide">
          {mediaType}
        </div>
      </div>
      {/* Top-right: rank */}
      <div className="absolute top-2.5 right-2.5 bg-black/70 text-white text-[10px] font-bold rounded-md px-1.5 py-0.5 tabular-nums z-10 pointer-events-none">
        #{rank}
      </div>
      {/* Bottom-right: top post badge */}
      {isTop && (
        <div className="absolute bottom-2.5 right-2.5 bg-amber-500 text-white text-[10px] font-medium rounded-md px-2 py-0.5 z-10 pointer-events-none">
          Top Post
        </div>
      )}
    </div>
  );
}

function DialogMedia({ mediaUrl, caption, isVideo }: { mediaUrl: string; caption: string; isVideo: boolean }) {
  const [loaded, setLoaded] = useState(false);

  if (isVideo) {
    return <VideoPlayer src={mediaUrl} aspectRatio="16:9" className="rounded-none border-0 max-h-[50vh]" />;
  }

  return (
    <div className="relative w-full aspect-video overflow-hidden">
      {/* Blurred background */}
      {loaded && (
        <Image
          src={mediaUrl}
          alt=""
          fill
          className="object-cover scale-110 blur-2xl opacity-40"
          sizes="672px"
          aria-hidden
        />
      )}
      {/* Loading skeleton */}
      {!loaded && <Skeleton className="absolute inset-0 h-full w-full rounded-none" />}
      {/* Sharp image */}
      <Image
        src={mediaUrl}
        alt={caption?.slice(0, 50) || "Post"}
        fill
        className={cn(
          "object-contain relative z-10 transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0",
        )}
        sizes="(max-width: 672px) 100vw, 672px"
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}

// Detail dialog for a single post
function PostDetailDialog({
  post,
  platform,
  pageName,
  open,
  onClose,
}: {
  post: TopPost;
  platform: string;
  pageName: string;
  open: boolean;
  onClose: () => void;
}) {
  const PlatformLogo = PLATFORM_LOGOS[platform.toLowerCase()];
  const isVideo = post.mediaType === "VIDEO";
  const isText = !post.mediaUrl;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl p-0 gap-0 overflow-hidden">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors border border-border/50"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Media */}
        {!isText && <DialogMedia mediaUrl={post.mediaUrl} caption={post.caption} isVideo={isVideo} />}

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Platform + date row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {PlatformLogo && (
                <div className="w-7 h-7 rounded-lg bg-muted/50 dark:bg-white/5 flex items-center justify-center">
                  <PlatformLogo className="h-4 w-4" />
                </div>
              )}
              <div>
                <span className="text-sm font-medium">{pageName}</span>
                <p className="text-[11px] text-muted-foreground">{safeDateFormat(post.postedOn)}</p>
              </div>
            </div>
            {post.permalink && (
              <a
                href={post.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                View original <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          {/* Caption */}
          <p className="text-sm leading-relaxed whitespace-pre-line">{post.caption || "No caption"}</p>

          {/* Engagement stats */}
          <div className="flex items-center gap-6 pt-3 border-t border-border/30">
            <div className="flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-red-400" />
              <span className="text-sm font-medium tabular-nums">{formatCompactNumber(post.likes)}</span>
              <span className="text-xs text-muted-foreground">likes</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MessageCircle className="h-4 w-4 text-blue-400" />
              <span className="text-sm font-medium tabular-nums">{formatCompactNumber(post.comments)}</span>
              <span className="text-xs text-muted-foreground">comments</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Share2 className="h-4 w-4 text-emerald-400" />
              <span className="text-sm font-medium tabular-nums">{formatCompactNumber(post.shares)}</span>
              <span className="text-xs text-muted-foreground">shares</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function TopPostsSection({ platforms }: TopPostsSectionProps) {
  const [selectedPost, setSelectedPost] = useState<{ post: TopPost; platform: string; pageName: string } | null>(null);

  const platformGroups = useMemo<PlatformGroup[]>(() => {
    return platforms
      .filter((p) => p.topPosts.length > 0)
      .map((p) => ({
        platform: p.platform,
        pageName: p.pageName,
        posts: [...p.topPosts].sort((a, b) => b.totalEngagement - a.totalEngagement),
      }));
  }, [platforms]);

  const totalPosts = platformGroups.reduce((sum, g) => sum + g.posts.length, 0);

  if (totalPosts === 0) {
    return (
      <Card className="border-dashed" data-testid="top-posts-section">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <p className="text-muted-foreground text-sm">No top posts for this period</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div data-testid="top-posts-section" className="space-y-6">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">Top Posts</h3>
          <InfoPopover
            description="Highest-performing posts by total engagement (likes + comments + shares) per connected platform in the selected period."
            side="bottom"
            align="start"
            iconClassName="h-3 w-3"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          {totalPosts} posts across {platformGroups.length} {platformGroups.length === 1 ? "platform" : "platforms"}
        </span>
      </div>

      {platformGroups.map((group) => {
        const Logo = PLATFORM_LOGOS[group.platform.toLowerCase()];

        return (
          <div key={`${group.platform}-${group.pageName}`} className="space-y-3">
            {/* Platform header */}
            <div className="flex items-center gap-2.5">
              {Logo && (
                <div className="w-6 h-6 rounded-md bg-muted/50 dark:bg-white/5 flex items-center justify-center">
                  <Logo className="h-3.5 w-3.5" />
                </div>
              )}
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-medium">{group.pageName}</span>
                <span className="text-xs text-muted-foreground capitalize">{group.platform}</span>
                <span className="text-xs text-muted-foreground">- {group.posts.length} posts</span>
              </div>
            </div>

            {/* Posts grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.posts.map((post, i) => {
                const isTop = i === 0 && post.totalEngagement > 0;
                const noEngagement = post.totalEngagement === 0;

                return (
                  <motion.div
                    key={post.postId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                  >
                    <Card
                      className={cn(
                        "overflow-hidden border-border/50 group hover:border-border transition-colors cursor-pointer",
                        isTop && "ring-1 ring-amber-500/30",
                      )}
                      onClick={() => setSelectedPost({ post, platform: group.platform, pageName: group.pageName })}
                      data-testid={`post-card-${post.postId}`}
                    >
                      <PostThumbnail
                        mediaUrl={post.mediaUrl}
                        caption={post.caption}
                        mediaType={post.mediaType}
                        platform={group.platform}
                        rank={i + 1}
                        isTop={isTop}
                      />
                      <CardContent className="p-4 space-y-3">
                        <p className="text-sm line-clamp-2 leading-relaxed">{post.caption || "No caption"}</p>
                        <p className="text-[11px] text-muted-foreground">{safeDateFormat(post.postedOn)}</p>
                        <div className="flex items-center justify-between pt-3 border-t border-border/30">
                          <div className={cn("flex items-center gap-4 text-sm", noEngagement && "opacity-40")}>
                            <span className="flex items-center gap-1 tabular-nums">
                              <Heart
                                className={cn("h-3.5 w-3.5", noEngagement ? "text-muted-foreground" : "text-red-400")}
                              />
                              {formatCompactNumber(post.likes)}
                            </span>
                            <span className="flex items-center gap-1 tabular-nums">
                              <MessageCircle
                                className={cn("h-3.5 w-3.5", noEngagement ? "text-muted-foreground" : "text-blue-400")}
                              />
                              {formatCompactNumber(post.comments)}
                            </span>
                            <span className="flex items-center gap-1 tabular-nums">
                              <Share2
                                className={cn(
                                  "h-3.5 w-3.5",
                                  noEngagement ? "text-muted-foreground" : "text-emerald-400",
                                )}
                              />
                              {formatCompactNumber(post.shares)}
                            </span>
                          </div>
                          {post.permalink && (
                            <a
                              href={post.permalink}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`View on ${group.platform}`}
                              className="text-muted-foreground hover:text-foreground transition-colors"
                              onClick={(e) => e.stopPropagation()}
                              data-testid={`post-link-${post.postId}`}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Detail dialog */}
      {selectedPost && (
        <PostDetailDialog
          post={selectedPost.post}
          platform={selectedPost.platform}
          pageName={selectedPost.pageName}
          open={!!selectedPost}
          onClose={() => setSelectedPost(null)}
        />
      )}
    </div>
  );
}
