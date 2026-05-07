"use client";

import { useState } from "react";
import Image from "next/image";
import { PostCardMediaProps } from "../types";
import { usePostCard } from "../post-card-context";
import { cn } from "@/lib/utils";
import noImagePlaceholder from "@/assets/images/no-image-placeholder.webp";
import { Play } from "lucide-react";

export function PostCardMedia({ className }: PostCardMediaProps) {
  const { post } = usePostCard();
  const [imageError, setImageError] = useState(false);

  if (!post.media) {
    return null;
  }

  const { type, url, thumbnailUrl } = post.media;
  const displayUrl = imageError ? null : (thumbnailUrl || url);
  const isVideo = type === "video" || type === "reel";

  // No media URL available
  if (!displayUrl) {
    return (
      <div className={cn("relative w-full px-4 pb-3", className)}>
        <div className="relative w-full h-[24.375rem] overflow-hidden rounded-lg">
          <Image
            src={noImagePlaceholder}
            alt="Placeholder image"
            fill
            className="object-cover rounded-lg"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative w-full px-4 pb-3", className)}>
      <div className="relative w-full h-[24.375rem] overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
        <Image
          src={displayUrl}
          alt={post.caption || "Post media"}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 506px"
          className="object-cover rounded-lg"
          onError={() => setImageError(true)}
          priority={false}
          quality={85}
        />

        {/* Video play overlay */}
        {isVideo && !imageError && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Play className="w-8 h-8 text-white ml-1" fill="white" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
