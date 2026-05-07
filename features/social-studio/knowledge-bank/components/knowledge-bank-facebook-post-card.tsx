"use client";

import { useEffect, useRef, useState } from "react";

import { FacebookPost } from "@/features/social/collected-posts/types";
import { TrainingStatusBadge } from "./training-status-badge";

// Extend Window interface for Facebook SDK
declare global {
  interface Window {
    FB?: {
      XFBML: {
        parse: (element?: HTMLElement) => void;
      };
    };
    fbAsyncInit?: () => void;
  }
}

interface KnowledgeBankFacebookPostCardProps {
  post: FacebookPost;
  pageName?: string;
}

export default function KnowledgeBankFacebookPostCard({ post }: KnowledgeBankFacebookPostCardProps) {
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

    // Load Facebook SDK if not already loaded
    const loadFacebookSDK = () => {
      if (window.FB) {
        window.FB.XFBML.parse(containerRef.current || undefined);
        return;
      }

      // Check if script is already being loaded
      if (document.getElementById("facebook-jssdk")) {
        // SDK script exists but FB not ready yet, wait for it
        const checkFB = setInterval(() => {
          if (window.FB) {
            clearInterval(checkFB);
            window.FB.XFBML.parse(containerRef.current || undefined);
          }
        }, 100);
        return;
      }

      window.fbAsyncInit = () => {
        window.FB?.XFBML.parse(containerRef.current || undefined);
      };

      const script = document.createElement("script");
      script.id = "facebook-jssdk";
      script.src = "https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v24.0";
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    };

    loadFacebookSDK();

    return () => observer.disconnect();
  }, [post.permalinkUrl]);

  return (
    <div className="bg-white min-h-[400px] relative overflow-hidden">
      {post.isTrainingEligible && <TrainingStatusBadge isTrained={post.isTrained} />}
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
          data-href={post.permalinkUrl}
          data-width="auto"
          data-adapt-container-width="true"
          data-show-text="true"
        />
      </div>
    </div>
  );
}
