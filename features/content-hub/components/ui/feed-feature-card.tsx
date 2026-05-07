"use client";

import { MessageCircleMore, TrendingUp } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import SunglassEmoji from "@/assets/icons/content-hub-icons/sunglass-emoji";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import placeholderAnalytics from "@/assets/placeholders/placeholder-analytics.jpg";
import { HoverVideo } from "@/components/hover-video";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { PlatformType } from "../../types/content-hub-analytics.types";
import { InsightItem, PerformanceMetrics, ReactionItem } from "../../types/facebook-analytics-types";
import { getSentimentBorderClass } from "../../utils/sentiment-style";
import CustomBadge from "./custom-badge";
import { DeepInsightSheet } from "./deep-insight-sheet";
import { VideoPlayerModal } from "./video-player-modal";

const DEFAULT_PAGE_IMAGE = placeholderAnalytics.src;

export interface FeedFeatureCardProps {
  id: number;
  platformType: PlatformType;
  postImage: string;
  videoUrl?: string | null;
  pageImage: string;
  pageName: string;
  postType: string;
  postDate: string;
  platform: string;
  sentiment: string;
  grade: string;
  gradeColorClass?: string;
  postText: string;
  reactions: ReactionItem[];
  insights: InsightItem[];
  performanceMetrics: PerformanceMetrics[];
  maxTextLength?: number;
  // Post identifiers for fetching comments
  postId?: string | null; // Facebook post ID
  mediaId?: string | null; // Instagram media ID
}

export function FeedFeatureCard({
  id,
  platformType,
  postImage,
  videoUrl,
  pageImage,
  pageName,
  postType,
  postDate,
  platform,
  sentiment,
  grade,
  gradeColorClass = "bg-success/10 text-success border-success",
  postText,
  reactions,
  insights,
  performanceMetrics,
  maxTextLength = 120,
  postId,
  mediaId,
}: FeedFeatureCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDeepInsightOpen, setIsDeepInsightOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [pageImageSrc, setPageImageSrc] = useState(pageImage);

  // state for initial tab
  const [initialTab, setInitialTab] = useState<string>("overview");

  const hasMedia = videoUrl || postImage;

  // When no media, allow more text to fill the image space
  const effectiveMaxLength = hasMedia ? maxTextLength : 500;

  const shouldShowButton = postText.length > effectiveMaxLength;
  const displayText = isExpanded || !shouldShowButton ? postText : postText.slice(0, effectiveMaxLength) + "...";

  const renderTextWithHashtags = (text: string) => {
    const parts = text.split(/(#\w+)/g);
    return parts.map((part: string, index: number) => {
      if (part.startsWith("#")) {
        return (
          <span key={index} className="text-info">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  const getPlatformLogo = () => {
    const platformLower = platform.toLowerCase();
    if (platformLower === "instagram") return <InstagramLogo />;
    return <FacebookLogo />;
  };

  return (
    <>
      <div className="@container rounded-xl bg-card dark:bg-white/5 shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-shadow duration-200 border border-gray-100 dark:border-transparent">
        <div className="flex items-center justify-between gap-2 border-b p-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <div className="relative w-10 h-10 shrink-0">
                <Image
                  src={pageImageSrc}
                  alt="page image"
                  fill
                  className="rounded-full object-cover"
                  onError={() => setPageImageSrc(DEFAULT_PAGE_IMAGE)}
                />
                <div className="absolute bottom-0.5 right-0.5 flex items-center justify-center w-5 h-5 text-xs font-semibold bg-primary border rounded-full shadow-md">
                  {getPlatformLogo()}
                </div>
              </div>

              <div className="min-w-0">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <p className="text-sm truncate">{pageName}</p>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-white">{pageName}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <p className="text-muted-foreground text-xs mt-1">{postDate}</p>
              </div>
            </div>
          </div>
          <div className="shrink-0">
            <div className={`flex items-center gap-1.5 border rounded-full px-2 ${getSentimentBorderClass(sentiment)}`}>
              <div className="rounded-full p-1 text-xs flex items-center gap-1">
                <SunglassEmoji /> <span className="whitespace-nowrap">{sentiment}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Text Section */}
        <div className="p-3">
          <p className="text-sm">
            {renderTextWithHashtags(displayText)}
            {shouldShowButton && (
              <button onClick={() => setIsExpanded(!isExpanded)} className="font-medium ml-1">
                {isExpanded ? "See less" : "See more"}
              </button>
            )}
          </p>
        </div>

        {/* Media Section - only render if there's content */}
        {hasMedia && (
          <div className="mb-3">
            {videoUrl ? (
              <div className="cursor-pointer overflow-hidden bg-muted/50" onClick={() => setIsVideoModalOpen(true)}>
                <HoverVideo
                  src={videoUrl}
                  blurredBackground
                  videoClassName="relative w-full max-h-[350px] object-contain"
                />
              </div>
            ) : (
              <div className="relative overflow-hidden bg-muted/50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={postImage}
                  alt=""
                  role="presentation"
                  className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
                />
                <Image
                  src={postImage}
                  alt="Post image"
                  width={600}
                  height={600}
                  className="relative w-full max-h-[350px] object-contain"
                  sizes="(max-width: 1024px) 50vw, 33vw"
                />
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 @[280px]:grid-cols-4 gap-2 p-3 pt-0">
          {reactions.map((reaction, index) => {
            const isCommentBadge = reaction.icon === MessageCircleMore;
            return (
              <CustomBadge
                key={index}
                icon={reaction.icon}
                text={reaction.count}
                onClick={
                  isCommentBadge
                    ? () => {
                        setInitialTab("comments");
                        setIsDeepInsightOpen(true);
                      }
                    : undefined
                }
              />
            );
          })}
        </div>

        <div className="p-3 pt-0">
          <div className="bg-[#eaeaea82] dark:bg-white/5 rounded-xl p-2">
            <div className="flex items-center justify-between">
              <p className="text-base font-medium flex items-center gap-2">
                <TrendingUp size={18} /> Insight
              </p>
            </div>
            <div className="grid grid-cols-2 @[280px]:grid-cols-3 gap-2 mt-4">
              {insights.map((insight, index) => (
                <div key={index} className="rounded-xl bg-white/50 dark:bg-white/5 p-2 flex flex-col justify-between">
                  <h3 className="text-base mb-0.5">{insight.value}</h3>
                  <p className="text-[#656565] dark:text-white/70 text-xs">{insight.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 pt-0.5">
          <div className="deep-insight-btn-border">
            <button
              type="button"
              onClick={() => setIsDeepInsightOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-[#F6F6F7] dark:bg-[#1c1c1c] px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-gray-50 dark:hover:bg-[#202020]"
            >
              <SparkleCluster className="w-5 h-5" /> Deep Insight
            </button>
          </div>
        </div>
      </div>

      {/* Deep Insight Sheet - only mounted when open to avoid 60+ sheets with active API hooks */}
      {isDeepInsightOpen && (
        <DeepInsightSheet
          isOpen={isDeepInsightOpen}
          onClose={() => {
            setIsDeepInsightOpen(false);
            setInitialTab("overview"); // Reset on close
          }}
          initialTab={initialTab}
          id={id}
          platformType={platformType}
          postImage={postImage}
          videoUrl={videoUrl}
          pageImage={pageImage}
          pageName={pageName}
          postType={postType}
          postDate={postDate}
          platform={platform}
          sentiment={sentiment}
          grade={grade}
          gradeColorClass={gradeColorClass}
          postText={postText}
          reactions={reactions}
          insights={insights}
          performanceMetrics={performanceMetrics}
          postId={postId}
          mediaId={mediaId}
        />
      )}

      {/* Video Player Modal - only mounted when open */}
      {isVideoModalOpen && videoUrl && (
        <VideoPlayerModal isOpen={isVideoModalOpen} onClose={() => setIsVideoModalOpen(false)} videoUrl={videoUrl} />
      )}
    </>
  );
}
