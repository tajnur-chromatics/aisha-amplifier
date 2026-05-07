"use client";

import { Loader2, MessageSquare, Play, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import SunglassEmoji from "@/assets/icons/content-hub-icons/sunglass-emoji";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCommentsByPost } from "@/features/content-hub/hooks/use-comments-by-post";
import { useContentHubAnalyticsById } from "@/features/content-hub/hooks/use-content-hub-analytics";
import { HistoryType, PlatformType } from "@/features/content-hub/types/content-hub-analytics.types";
import { InsightItem, PerformanceMetrics, ReactionItem } from "@/features/content-hub/types/facebook-analytics-types";
import { getSentimentBorderClass } from "@/features/content-hub/utils/sentiment-style";
import { getChildComments } from "@/features/engagement-center/utils/thread-utils";
import { AiAnalysisCard } from "./ai-analysis-card";
import { CommentCard } from "./comment-card";
import { EngagementTimelineChart } from "./engagement-timeline-chart";
import { RealtimeInteractionChart } from "./realtime-interaction-chart";
import { VideoPlayerModal } from "./video-player-modal";

export interface DeepInsightSheetProps {
  isOpen: boolean;
  onClose: () => void;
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
  gradeColorClass: string;
  postText: string;
  reactions: ReactionItem[];
  insights: InsightItem[];
  performanceMetrics: PerformanceMetrics[];
  // Post identifiers for fetching comments
  postId?: string | null; // Facebook post ID
  mediaId?: string | null; // Instagram media ID
  initialTab?: string;
}

export function DeepInsightSheet({
  isOpen,
  onClose,
  id,
  platformType,
  postImage,
  videoUrl,
  pageImage,
  pageName,
  postDate,
  platform,
  sentiment,
  postText,
  performanceMetrics,
  postId,
  mediaId,
  initialTab = "overview",
}: DeepInsightSheetProps) {
  // Shared historyType state for both charts
  const [historyType, _setHistoryType] = useState<HistoryType>(HistoryType.Daily);

  // Change Tabs from defaultValue to value + onValueChange
  const [activeTab, setActiveTab] = useState(initialTab);

  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  // Fetch detailed analytics data for AI insights
  const { analytics, isGeneratingReasoning } = useContentHubAnalyticsById(
    id,
    { platformType },
    !isOpen, // Skip fetching when sheet is closed
  );

  // Fetch comments for this post
  const {
    comments,
    threadMap,
    isLoading: isLoadingComments,
    totalComments,
  } = useCommentsByPost({
    postId,
    mediaId,
    platformType,
    enabled: isOpen,
  });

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

  // Reset tab when initialTab changes (when sheet opens)
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      {/* Glass Blur Overlay */}
      <div
        className={`fixed inset-0 z-49 bg-black/10 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      <SheetContent
        side="right"
        className="w-full lg:max-w-[40%] p-0 overflow-hidden [&>button]:hidden z-50 bg-white/85 dark:bg-[#01020D]"
      >
        <SheetHeader className="sticky top-0 z-10 border-b border-b-primary/20 p-3">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2 text-xl">Deep Insight</SheetTitle>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-full">
              <X className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </Button>
          </div>
        </SheetHeader>

        <div className="overflow-y-auto h-[calc(100vh-80px)] px-5 py-2">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full bg-white/50 dark:bg-white/5 rounded-full p-1 mb-3">
              <TabsTrigger
                value="overview"
                className="rounded-full data-[state=active]:bg-[#F4F5F6] dark:data-[state=active]:bg-white/10 cursor-pointer transition-all duration-300 ease-in-out"
              >
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="comments"
                className="rounded-full data-[state=active]:bg-[#F4F5F6] dark:data-[state=active]:bg-white/10 cursor-pointer transition-all duration-300 ease-in-out"
              >
                Comments
              </TabsTrigger>
              <TabsTrigger
                value="performance"
                className="rounded-full data-[state=active]:bg-[#F4F5F6] dark:data-[state=active]:bg-white/10 cursor-pointer transition-all duration-300 ease-in-out"
              >
                Performance
              </TabsTrigger>
            </TabsList>
            <TabsContent
              value="overview"
              className="data-[state=active]:animate-in data-[state=active]:fade-in-50 data-[state=active]:slide-in-from-bottom-1 data-[state=active]:duration-300"
            >
              <div className="bg-white/50 dark:bg-white/5 rounded-xl pb-1.5 mb-4">
                <div className="p-3 pb-0">
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 shrink-0">
                      <Image src={pageImage} alt="page image" fill className="rounded-full object-cover" />
                      <div className="absolute bottom-0.5 right-0.5 flex items-center justify-center w-5 h-5 text-xs font-semibold bg-primary border rounded-full shadow-md">
                        {getPlatformLogo()}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="text-sm font-medium">{pageName}</p>
                      </div>
                      <p className="text-muted-foreground text-xs">{postDate}</p>
                    </div>
                  </div>
                </div>

                {(videoUrl || postImage) && (
                  <div className="my-3">
                    {videoUrl ? (
                      <div className="relative cursor-pointer group" onClick={() => setIsVideoModalOpen(true)}>
                        <video
                          src={videoUrl}
                          className=" object-contain w-full max-h-[400px]"
                          muted
                          playsInline
                          preload="metadata"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30  group-hover:bg-black/40 transition-colors">
                          <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Play className="w-8 h-8 text-black ml-1" fill="currentColor" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative  overflow-hidden">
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
                          className="relative rounded-xl object-contain w-full max-h-[400px]"
                        />
                      </div>
                    )}
                  </div>
                )}

                <p className="text-sm ml-3">{renderTextWithHashtags(postText)}</p>

                <div className="flex items-center gap-2 m-3">
                  <div
                    className={`rounded-full px-2 py-1 text-xs bg-card dark:bg-white/7 border flex items-center gap-1 ${getSentimentBorderClass(sentiment)}`}
                  >
                    <SunglassEmoji /> {sentiment}
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="mb-4 mt-3 bg-white/50 dark:bg-white/5 rounded-xl p-3">
                <h3 className="text-lg font-medium mb-3 flex items-center gap-2">Performance Metrics</h3>
                <div className="grid grid-cols-2 2xl:grid-cols-4 gap-3">
                  {performanceMetrics.map((metric, index) => (
                    <div key={index} className="rounded-xl bg-[#ebeaea] dark:bg-white/5 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-lg font-semibold">{metric.value}</p>
                        <metric.icon className="w-5 h-5 text-primary" />
                      </div>
                      <p className="text-xs text-muted-foreground">{metric.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Analysis Section */}
              <AiAnalysisCard
                performanceReasoning={analytics?.performanceReasoning}
                engagementReasoning={analytics?.engagementReasoning}
                reachReasoning={analytics?.reachReasoning}
                sentimentReasoning={analytics?.sentimentReasoning}
                suggestedHashtags={analytics?.suggestedHashtags}
                suggestedPostingTime={analytics?.suggestedPostingTime}
                suggestedRevisedPost={analytics?.suggestedRevisedPost}
                isGeneratingReasoning={isGeneratingReasoning}
              />

              <div className="mt-4">
                <RealtimeInteractionChart analyticsId={id} platformType={platformType} historyType={historyType} />
              </div>
              <div className="mt-4">
                <EngagementTimelineChart analyticsId={id} platformType={platformType} historyType={historyType} />
              </div>
            </TabsContent>
            <TabsContent
              value="comments"
              className="data-[state=active]:animate-in data-[state=active]:fade-in-50 data-[state=active]:slide-in-from-bottom-1 data-[state=active]:duration-300"
            >
              <div className="mt-2">
                <h1 className="text-lg font-medium mb-2">
                  {totalComments} {totalComments === 1 ? "Comment" : "Comments"}
                </h1>
                {isLoadingComments ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : comments.length > 0 ? (
                  <div className="grid gap-3">
                    {comments?.map((comment) => (
                      <CommentCard
                        key={comment.bentoCommentId}
                        comment={comment}
                        childReplies={getChildComments(threadMap, comment.commentId)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                    <MessageSquare className="h-12 w-12 mb-2 opacity-50" />
                    <p className="text-sm">No comments yet</p>
                  </div>
                )}
              </div>
            </TabsContent>
            <TabsContent
              value="performance"
              className="data-[state=active]:animate-in data-[state=active]:fade-in-50 data-[state=active]:slide-in-from-bottom-1 data-[state=active]:duration-300"
            >
              <div className="mt-4">
                {/* AI Analysis Section */}
                <AiAnalysisCard
                  performanceReasoning={analytics?.performanceReasoning}
                  engagementReasoning={analytics?.engagementReasoning}
                  reachReasoning={analytics?.reachReasoning}
                  sentimentReasoning={analytics?.sentimentReasoning}
                  suggestedHashtags={analytics?.suggestedHashtags}
                  suggestedPostingTime={analytics?.suggestedPostingTime}
                  suggestedRevisedPost={analytics?.suggestedRevisedPost}
                  isGeneratingReasoning={isGeneratingReasoning}
                />

                <div className="mt-4">
                  <RealtimeInteractionChart analyticsId={id} platformType={platformType} historyType={historyType} />
                </div>
                <div className="mt-4">
                  <EngagementTimelineChart analyticsId={id} platformType={platformType} historyType={historyType} />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>

      {/* Video Player Modal */}
      {videoUrl && (
        <VideoPlayerModal isOpen={isVideoModalOpen} onClose={() => setIsVideoModalOpen(false)} videoUrl={videoUrl} />
      )}
    </Sheet>
  );
}
