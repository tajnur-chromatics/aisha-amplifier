"use client";

import { loadFacebookSDK } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

interface FacebookPostCardProps {
  postLink: string;
}

export function FacebookPostCard({ postLink }: FacebookPostCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(false);

    // Use MutationObserver to detect when Facebook renders the iframe
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          const iframe = containerRef.current?.querySelector("iframe");
          if (iframe) {
            setIsLoaded(true);
            observer.disconnect();
            break;
          }
        }
      }
    });

    if (containerRef.current) {
      observer.observe(containerRef.current, {
        childList: true,
        subtree: true,
      });
    }

    loadFacebookSDK(containerRef);

    return () => observer.disconnect();
  }, [postLink]);

  return (
    <div className="bg-white min-h-[400px] relative">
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
            <div className="space-y-2 pt-2">
              <div className="h-3 w-full bg-gray-200 rounded" />
              <div className="h-3 w-4/5 bg-gray-200 rounded" />
              <div className="h-3 w-3/5 bg-gray-200 rounded" />
            </div>
            <div className="h-48 w-full bg-gray-200 rounded mt-4" />
          </div>
        </div>
      )}
      <div
        ref={containerRef}
        className={`w-full transition-opacity duration-300 ${isLoaded ? "opacity-100" : "opacity-0"}`}
      >
        <div
          className="fb-post"
          data-href={postLink}
          data-width="auto"
          data-adapt-container-width="true"
          data-show-text="true"
        />
      </div>
    </div>
  );
}
