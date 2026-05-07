"use client";

import { useEffect, useRef, useState } from "react";

import { InstagramPost } from "@/features/social/collected-posts/types";
import { TrainingStatusBadge } from "./training-status-badge";

interface KnowledgeBankInstagramPostCardProps {
  post: InstagramPost;
  username?: string;
}

export default function KnowledgeBankInstagramPostCard({ post }: KnowledgeBankInstagramPostCardProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [height, setHeight] = useState(600);

  // Build embed URL: append /embed/captioned/ to the permalink
  const embedUrl = post.permalink.endsWith("/")
    ? `${post.permalink}embed/captioned/`
    : `${post.permalink}/embed/captioned/`;

  // Listen for postMessage height updates from Instagram's embed iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://www.instagram.com") return;

      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;

        if (data?.type === "MEASURE" && data?.details?.height) {
          // Match the message to this specific iframe
          if (iframeRef.current && event.source === iframeRef.current.contentWindow) {
            setHeight(data.details.height);
          }
        }
      } catch {
        // Ignore non-JSON messages
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <div className="bg-white min-h-[400px] relative rounded-lg overflow-hidden" style={{ height: `${height}px` }}>
      {/* Skeleton placeholder */}
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse">
          <div className="p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full" />
              <div className="space-y-2">
                <div className="h-3 w-24 bg-gray-200 rounded" />
                <div className="h-2 w-16 bg-gray-200 rounded" />
              </div>
            </div>
            <div className="h-64 w-full bg-gray-200 rounded mt-4" />
            <div className="space-y-2 pt-2">
              <div className="h-3 w-full bg-gray-200 rounded" />
              <div className="h-3 w-4/5 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      )}
      <div className="relative">
        {post.isTrainingEligible && <TrainingStatusBadge isTrained={post.isTrained} />}
        <iframe
          ref={iframeRef}
          title="Instagram post embed"
          src={embedUrl}
          className={`w-full border-0 transition-opacity duration-300 ${isLoaded ? "opacity-100" : "opacity-0"}`}
          style={{ height: `${height}px` }}
          allow="encrypted-media"
          onLoad={() => setIsLoaded(true)}
        />
      </div>
    </div>
  );
}
