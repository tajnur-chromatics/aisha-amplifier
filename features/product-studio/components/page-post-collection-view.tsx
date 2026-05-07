"use client";

import { Database, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PostCard } from "@/features/brand-setup/components/post-card";
import { generatePostId, parseMediaUrl } from "@/features/brand-setup/utils/post-helpers";
import type { PostDetailDialogPost } from "@/features/onboarding/components/post-detail-dialog";
import { PostDetailDialog } from "@/features/onboarding/components/post-detail-dialog";
import type { CollectedBrandDataPost } from "@/features/social/collected-posts";
import { usePagePostCollection } from "@/features/social/collected-posts/hooks/use-page-post-collection";
import type { PageDataPlatform } from "@/features/social/collected-posts/services/collected-posts.service";

interface PagePostCollectionViewProps {
  brandId: number;
  userPageTokenId: number;
  platform: PageDataPlatform;
  onComplete?: () => void;
}

export function PagePostCollectionView({
  brandId,
  userPageTokenId,
  platform,
  onComplete,
}: PagePostCollectionViewProps) {
  const [detailPost, setDetailPost] = useState<(CollectedBrandDataPost & { accountName?: string }) | null>(null);

  const {
    collectedData,
    posts,
    isLoading,
    isFetching,
    collectMutation,
    isAutoCollecting,
    selectedPostIds,
    togglePostSelection,
    selectAll,
    clearSelection,
    isSubmitting,
    submitAndAnalyze,
    hasPosts,
  } = usePagePostCollection({ userPageTokenId, platform, brandId });

  const selectedCount = selectedPostIds.length;
  const isCollecting = collectMutation.isPending;
  const pageLabel =
    collectedData?.instagramUsername && platform === "instagram"
      ? `@${collectedData.instagramUsername}`
      : (collectedData?.pageName ?? "this page");

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div
        data-testid="page-post-collection-view"
        className="flex-1 overflow-y-auto p-5 gap-5 rounded-xl bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 shadow-sm flex flex-col"
      >
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-56 rounded-2xl" />
            ))}
          </div>
        ) : isAutoCollecting ? (
          <Card className="w-full overflow-hidden rounded-2xl bg-white/40 dark:bg-white/20">
            <div className="py-12 px-4 text-center flex flex-col items-center gap-4">
              <Loader2 className="h-10 w-10 text-muted-foreground animate-spin" />
              <div className="space-y-1.5 max-w-md">
                <h3 className="text-lg font-semibold">Collecting posts...</h3>
                <p className="text-sm text-muted-foreground">
                  Importing recent content from {pageLabel}. This may take a moment.
                </p>
              </div>
            </div>
          </Card>
        ) : !hasPosts ? (
          <Card className="w-full overflow-hidden rounded-2xl bg-white/40 dark:bg-white/20">
            <div className="py-12 px-4 text-center flex flex-col items-center gap-4">
              <Database className="w-12 h-12 text-muted-foreground" />
              <div className="space-y-1.5 max-w-md">
                <h3 className="text-lg font-semibold">No posts collected yet</h3>
                <p className="text-sm text-muted-foreground">
                  Trigger post collection to import recent content from {pageLabel}. You can then pick which posts to
                  train the AI on.
                </p>
              </div>
              <Button
                data-testid="trigger-post-collection"
                onClick={() => collectMutation.mutate()}
                disabled={isCollecting || isFetching}
                className="gap-2"
              >
                {isCollecting || isFetching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Collecting posts...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Trigger Post Collection
                  </>
                )}
              </Button>
            </div>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 sticky top-0 z-10 bg-white/60 dark:bg-white/10 backdrop-blur p-2 rounded-lg">
              <div className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{selectedCount}</span> of {posts.length} posts selected
                for training
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={selectedCount === posts.length ? clearSelection : selectAll}
                  data-testid="toggle-select-all-posts"
                >
                  {selectedCount === posts.length ? "Clear all" : "Select all"}
                </Button>
                <Button
                  onClick={() => {
                    submitAndAnalyze();
                    if (onComplete) {
                      // Call onComplete after a short delay to allow the mutation to process
                      setTimeout(onComplete, 500);
                    }
                  }}
                  disabled={isSubmitting}
                  className="gap-2"
                  data-testid="submit-and-analyze-posts"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>Submit & Analyze</>
                  )}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {posts.map((post, postIdx) => {
                const postId = generatePostId(post);
                return (
                  <PostCard
                    key={postId}
                    post={post}
                    postId={postId}
                    isSelected={selectedPostIds.includes(postId)}
                    animationDelay={postIdx * 0.04}
                    onToggle={() => togglePostSelection(postId)}
                    onViewDetails={() => {
                      setDetailPost({
                        ...post,
                        accountName: collectedData?.pageName || collectedData?.instagramUsername,
                      });
                    }}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
      <PostDetailDialog
        post={
          detailPost
            ? ({
                ...detailPost,
                mediaUrl: parseMediaUrl(detailPost.mediaUrl) || "",
                platform: detailPost.platform,
                content: detailPost.content,
                postedOn: detailPost.postedOn,
                permalink: detailPost.permalink,
                type: detailPost.type,
              } as PostDetailDialogPost)
            : null
        }
        open={!!detailPost}
        onOpenChange={(open) => !open && setDetailPost(null)}
      />
    </div>
  );
}
