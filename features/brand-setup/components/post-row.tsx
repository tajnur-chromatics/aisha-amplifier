import { ExternalLink, Eye, Type } from "lucide-react";
import { motion } from "motion/react";

import noImagePlaceholder from "@/assets/images/no-image-placeholder.webp";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TypeBadge } from "@/features/brand-setup/components/type-badge";
import { parseMediaUrl } from "@/features/brand-setup/utils/post-helpers";
import type { CollectedBrandDataPost } from "@/features/social/collected-posts";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";

interface PostRowProps {
  post: CollectedBrandDataPost;
  postId: string;
  isSelected: boolean;
  animationDelay: number;
  accountName?: string;
  onToggle: () => void;
  onViewDetails: () => void;
}

export function PostRow({ post, postId, isSelected, animationDelay, onToggle, onViewDetails }: PostRowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: animationDelay }}
      className={cn(
        "group flex items-center gap-4 p-3 rounded-xl border transition-all duration-200 cursor-pointer",
        isSelected
          ? "border-primary/40 bg-primary/5 shadow-sm"
          : "border-border/60 bg-card hover:border-border hover:shadow-sm",
      )}
      onClick={onToggle}
      data-testid={`post-row-${postId}`}
    >
      <Checkbox
        checked={isSelected}
        onCheckedChange={onToggle}
        onClick={(e) => e.stopPropagation()}
        className="shrink-0"
        data-testid={`post-checkbox-${postId}`}
      />

      {post.type.toLowerCase() === "status" ? (
        <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-linear-to-br from-primary/10 to-indigo-500/10 border border-primary/20 shrink-0 flex items-center justify-center">
          <Type className="w-5 h-5 text-primary" />
        </div>
      ) : (
        <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-muted shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={parseMediaUrl(post.mediaUrl) || noImagePlaceholder.src}
            alt="Post thumbnail"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = noImagePlaceholder.src;
            }}
          />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium line-clamp-1 text-foreground">{post.content || "No caption provided."}</p>
        <div className="flex items-center gap-2 mt-1">
          <TypeBadge type={post.type} />
          <span className="text-xs text-muted-foreground">
            {parseBackendTimestamp(post.postedOn).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="outline"
          size="sm"
          className="h-8 text-xs"
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails();
          }}
          data-testid={`view-details-${postId}`}
        >
          <Eye className="w-3.5 h-3.5 mr-1" />
          Details
        </Button>
        {post.permalink && (
          <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground" asChild>
            <a href={post.permalink} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
              <ExternalLink className="w-3.5 h-3.5 mr-1" />
              Original
            </a>
          </Button>
        )}
      </div>
    </motion.div>
  );
}
