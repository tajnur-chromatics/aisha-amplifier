"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { ScrollToTopButton } from "@/components/common/scroll-to-top-button";
import {
  FacebookInteractions,
  InstagramInteractions,
  mapNumericStatus,
  PostCard,
  PostCardData,
  SocialPlatform,
  toPostCardMedia,
} from "@/components/social/post-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAiGeneratedPostsInfinite } from "@/features/ai-generated-posts/hooks";
import { AiGeneratedPost, PostStatus } from "@/features/ai-generated-posts/types";
import EmptyState from "@/features/social-studio/facebook-instagram/components/posts/empty-state";
import type { GeneratorIds } from "@/features/user-comments/types";
import { parseSentimentAnalysis } from "@/features/users/utils/sentiment-helpers";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import FacebookCommentsDialog from "./facebook-comments-dialog";
import InstagramCommentsDialog from "./instagram-comments-dialog";

interface AiGeneratedPostsListProps {
  platform: "facebook" | "instagram";
  userPageTokenId?: number;
  pageName?: string;
  pageId?: string;
  pageProfilePicUrl?: string;
  instagramProfilePicUrl?: string;
  username?: string;
  instagramUserId?: string;
  status?: "published" | "scheduled" | "ai-generated";
  onEditPost?: (post: AiGeneratedPost) => void;
  onDeletePost?: (postId: number) => void;
  onPublishNow?: (postId: number) => void;
  onSchedulePost?: (post: AiGeneratedPost) => void;
}

// Helper to get profile photo URL, preferring API-provided URLs with Graph API fallback
function getProfilePhotoUrl(
  pageId?: string,
  loginMethod?: string,
  pageProfilePicUrl?: string,
  instagramProfilePicUrl?: string,
): string | undefined {
  if (loginMethod === "instagram") return instagramProfilePicUrl;
  if (pageProfilePicUrl) return pageProfilePicUrl;
  if (!pageId || pageId.startsWith("ig-direct-")) return undefined;
  return `https://graph.facebook.com/${pageId}/picture?type=small`;
}

// Helper to parse media URL from JSON string
function parseMediaUrl(mediaUrlsJson: string): string {
  try {
    const parsed = JSON.parse(mediaUrlsJson);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed[0];
    }
    return "";
  } catch {
    return "";
  }
}

// Adapter function to convert AiGeneratedPost to PostCardData
function adaptAiGeneratedPost(
  post: AiGeneratedPost,
  platform: SocialPlatform,
  accountName: string,
  accountAvatar?: string,
): PostCardData {
  return {
    id: post.aiGeneratedPostId,
    platform,
    accountName,
    accountAvatar,
    caption: post.content,
    media: toPostCardMedia(post.mediaUrlsJson),
    status: mapNumericStatus(post.status),
    scheduledAt: post.publishAtUtc,
    publishedAt: post.publishedOnUtc,
    sentimentAnalysis: parseSentimentAnalysis(post.sentimentAnalysisJson) ?? undefined,
    permalink: post.plublishedPostLink,
  };
}

export default function AiGeneratedPostsList({
  platform,
  userPageTokenId,
  pageName,
  pageId,
  pageProfilePicUrl,
  instagramProfilePicUrl,
  username,
  status = "scheduled",
  onEditPost,
  onDeletePost,
  onPublishNow,
  onSchedulePost,
}: AiGeneratedPostsListProps) {
  const apiParams = {
    Platform: platform === "facebook" ? "Facebook" : "Instagram",
    Published: status === "published" ? true : false,
    UserPageTokenId: userPageTokenId,
  };

  const {
    data: posts,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isError,
  } = useAiGeneratedPostsInfinite(apiParams);

  // Infinite scroll trigger
  const observerTarget = useInfiniteScroll({
    onLoadMore: () => fetchNextPage(),
    hasMore: !!hasNextPage,
    isLoading: isFetchingNextPage,
  });

  // Determine account name and avatar based on platform
  const accountName = platform === "facebook" ? pageName || "" : username?.replace(/^@/, "") || "";

  const accountAvatar = getProfilePhotoUrl(pageId, platform, pageProfilePicUrl, instagramProfilePicUrl);

  // Store original post reference for callbacks
  const postMap = new Map<number, AiGeneratedPost>();
  (posts || []).forEach((post) => {
    postMap.set(post.aiGeneratedPostId, post);
  });

  if (isLoading) {
    return (
      <div className="columns-1 lg:columns-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="break-inside-avoid mb-6">
            <Skeleton className="h-[600px] w-full rounded-2xl bg-white/40 dark:bg-white/20" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="w-full overflow-hidden rounded-2xl bg-white/40 dark:bg-white/20">
        <div className="py-12 px-4 text-center">
          <div className="flex justify-center mb-4">
            <AlertCircle className="w-12 h-12 text-destructive" />
          </div>
          <h3 className="text-lg font-semibold mb-2 text-destructive">Failed to load posts</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Something went wrong while loading the posts. Please try again.
          </p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </Card>
    );
  }

  if (!posts || posts.length === 0) {
    return <EmptyState type={status === "published" ? "no-posts" : "no-scheduled"} platform={platform} />;
  }

  return (
    <>
      <ScrollToTopButton />
      <div className="space-y-6">
        {/* Posts Masonry Layout */}
        <div className="columns-1 lg:columns-2 gap-6">
          {posts.map((post) => {
            const postCardData = adaptAiGeneratedPost(post, platform, accountName, accountAvatar);

            return (
              <div key={post.aiGeneratedPostId} className="break-inside-avoid mb-6">
                <PostCard
                  post={postCardData}
                  onEdit={(data) => {
                    const originalPost = postMap.get(data.id as number);
                    if (originalPost && onEditPost) {
                      onEditPost(originalPost);
                    }
                  }}
                  onDelete={(id) => {
                    if (onDeletePost) {
                      onDeletePost(id as number);
                    }
                  }}
                  onPublishNow={(data) => {
                    if (onPublishNow) {
                      onPublishNow(data.id as number);
                    }
                  }}
                  onSchedule={(data) => {
                    const originalPost = postMap.get(data.id as number);
                    if (originalPost && onSchedulePost) {
                      onSchedulePost(originalPost);
                    }
                  }}
                >
                  {post.status === PostStatus.Published &&
                    (platform === "facebook" ? (
                      <FacebookCommentsDialog
                        getMessage={post.content}
                        getTimeDisplay={post.publishedOnUtc}
                        pageName={accountName}
                        pageProfilePicUrl={accountAvatar}
                        mediaUrl={parseMediaUrl(post.mediaUrlsJson)}
                        generatorIds={
                          {
                            aiGeneratedPostId: post.aiGeneratedPostId,
                            customPostGeneratorId: null,
                            customImageGeneratorId: null,
                            customReelGeneratorId: null,
                          } as GeneratorIds
                        }
                      >
                        <div className="w-full">
                          <FacebookInteractions
                            disableAll={false}
                            onCommentClick={() => {}}
                            commentCount={post.commentCount}
                            criticalCommentCount={post.criticalCommentCount}
                          />
                        </div>
                      </FacebookCommentsDialog>
                    ) : (
                      <InstagramCommentsDialog
                        renderCaption={<span>{post.content}</span>}
                        getTimeDisplay={post.publishedOnUtc}
                        displayUsername={accountName}
                        userInitial={accountName?.charAt(0)?.toUpperCase() || "?"}
                        profilePicUrl={accountAvatar}
                        mediaUrl={parseMediaUrl(post.mediaUrlsJson)}
                        mediaType="IMAGE"
                        permalink={post.plublishedPostLink || ""}
                        caption={post.content}
                        generatorIds={
                          {
                            aiGeneratedPostId: post.aiGeneratedPostId,
                            customPostGeneratorId: null,
                            customImageGeneratorId: null,
                            customReelGeneratorId: null,
                          } as GeneratorIds
                        }
                      >
                        <div className="w-full">
                          <InstagramInteractions
                            disableAll={false}
                            onCommentClick={() => {}}
                            commentCount={post.commentCount}
                            criticalCommentCount={post.criticalCommentCount}
                          />
                        </div>
                      </InstagramCommentsDialog>
                    ))}
                </PostCard>
              </div>
            );
          })}
        </div>

        {/* Infinite scroll trigger */}
        <div
          ref={observerTarget}
          className="h-10 flex items-center justify-center"
          role="status"
          aria-live="polite"
          aria-label="Loading more posts"
        >
          {isFetchingNextPage && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading more posts...
            </div>
          )}
        </div>

        {/* Load More button as fallback */}
        {!isFetchingNextPage && hasNextPage && (
          <div className="flex justify-center py-4">
            <Button variant="outline" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
              Load More
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
