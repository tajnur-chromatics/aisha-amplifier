import { Check, ExternalLink, Eye } from "lucide-react";
import { motion } from "motion/react";

import noImagePlaceholder from "@/assets/images/no-image-placeholder.webp";
import { Button } from "@/components/ui/button";
import { TypeBadge } from "@/features/brand-setup/components/type-badge";
import { parseMediaUrl } from "@/features/brand-setup/utils/post-helpers";
import type { CollectedBrandDataPost } from "@/features/social/collected-posts";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";

interface PostCardProps {
  post: CollectedBrandDataPost;
  postId: string;
  isSelected: boolean;
  animationDelay: number;
  onToggle: () => void;
  onViewDetails: () => void;
}

export function PostCard({ post, postId, isSelected, animationDelay, onToggle, onViewDetails }: PostCardProps) {
  const isStatus = post.type.toLowerCase() === "status";
  const thumbnailUrl = parseMediaUrl(post.mediaUrl) || noImagePlaceholder.src;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: animationDelay, duration: 0.3, ease: "easeOut" }}
      className={cn(
        "group relative flex flex-col rounded-xl border overflow-hidden cursor-pointer transition-all duration-200",
        isSelected
          ? "border-primary/50 shadow-md shadow-primary/10 ring-1 ring-primary/20"
          : "border-border/60 bg-card hover:border-border hover:shadow-md",
      )}
      onClick={onToggle}
      data-testid={`post-card-${postId}`}
    >
      {isStatus ? (
        /* Text-only card - single section */
        <div className="relative flex flex-col justify-between aspect-square p-3 from-primary/5 to-indigo-500/5 flex-1">
          <div className="flex-1 min-h-0">
            <p className="text-xs leading-relaxed text-foreground/80 line-clamp-[8]">
              {post.content || "No caption provided."}
            </p>
          </div>
          <div className="flex items-end justify-between mt-2">
            <TypeBadge type={post.type} />
            <p className="text-[11px] text-muted-foreground">
              {parseBackendTimestamp(post.postedOn).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>

          {/* Selection overlay */}
          <div
            className={cn(
              "absolute inset-0 transition-all duration-200 rounded-xl",
              isSelected ? "bg-transparent" : "bg-transparent group-hover:bg-black/5 dark:group-hover:bg-white/5",
            )}
          />

          {/* Checkbox indicator */}
          <div
            className={cn(
              "absolute top-2 left-2 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200",
              isSelected
                ? "bg-primary border-primary text-white scale-100"
                : "border-muted-foreground/30 bg-muted/50 scale-90 opacity-0 group-hover:opacity-100 group-hover:scale-100",
            )}
          >
            {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
          </div>

          {/* Hover action buttons */}
          <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
            <Button
              variant="secondary"
              size="icon"
              className="h-7 w-7 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-sm shadow-sm hover:bg-white dark:hover:bg-black/90"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails();
              }}
              data-testid={`view-details-card-${postId}`}
            >
              <Eye className="w-3.5 h-3.5 text-foreground" />
            </Button>
            {post.permalink && (
              <Button
                variant="secondary"
                size="icon"
                className="h-7 w-7 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-sm shadow-sm hover:bg-white dark:hover:bg-black/90"
                asChild
              >
                <a href={post.permalink} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                  <ExternalLink className="w-3.5 h-3.5 text-foreground" />
                </a>
              </Button>
            )}
          </div>
        </div>
      ) : (
        /* Media card - thumbnail + footer */
        <>
          <div className="relative aspect-square overflow-hidden bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbnailUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbnailUrl}
              alt="Post thumbnail"
              className="relative w-full h-full object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = noImagePlaceholder.src;
              }}
            />

            {/* Selection overlay */}
            <div
              className={cn(
                "absolute inset-0 transition-all duration-200",
                isSelected ? "bg-transparent" : "bg-transparent group-hover:bg-black/5 dark:group-hover:bg-white/5",
              )}
            />

            {/* Checkbox indicator */}
            <div
              className={cn(
                "absolute top-2 left-2 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200",
                isSelected
                  ? "bg-primary border-primary text-white scale-100"
                  : "border-white/70 bg-black/20 backdrop-blur-sm scale-90 opacity-0 group-hover:opacity-100 group-hover:scale-100",
              )}
            >
              {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </div>

            {/* Type badge overlay */}
            <div className="absolute bottom-2 left-2">
              <TypeBadge type={post.type} />
            </div>

            {/* Hover action buttons */}
            <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
              <Button
                variant="secondary"
                size="icon"
                className="h-7 w-7 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-sm shadow-sm hover:bg-white dark:hover:bg-black/90"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetails();
                }}
                data-testid={`view-details-card-${postId}`}
              >
                <Eye className="w-3.5 h-3.5 text-foreground" />
              </Button>
              {post.permalink && (
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-sm shadow-sm hover:bg-white dark:hover:bg-black/90"
                  asChild
                >
                  <a
                    href={post.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-foreground" />
                  </a>
                </Button>
              )}
            </div>
          </div>

          {/* Content footer */}
          <div className="p-2.5 space-y-1.5">
            <p className="text-xs font-medium line-clamp-2 leading-relaxed text-foreground/90">
              {post.content || "No caption provided."}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {parseBackendTimestamp(post.postedOn).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </>
      )}
    </motion.div>
  );
}
