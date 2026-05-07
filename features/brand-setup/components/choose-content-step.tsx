"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Sparkles } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { OrbitLoader } from "@/components/ui/orbit-loader";
import { BRAND } from "@/constants/brand";
import { useAuth } from "@/context/auth/auth-context";
import { useBrandSetup } from "@/context/brand-setup-context";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";
import { EmptyContentState } from "@/features/brand-setup/components/empty-content-state";
import { FloatingActionBar } from "@/features/brand-setup/components/floating-action-bar";
import { PlatformIcon } from "@/features/brand-setup/components/platform-icon";
import { PostCard } from "@/features/brand-setup/components/post-card";
import { PostRow } from "@/features/brand-setup/components/post-row";
import type { ViewMode } from "@/features/brand-setup/components/view-toggle";
import { ViewToggle } from "@/features/brand-setup/components/view-toggle";
import { getPreviousPathForFlow } from "@/features/brand-setup/config/brand-setup-steps";
import { usePostSelection } from "@/features/brand-setup/hooks/use-post-selection";
import { generatePostId, parseMediaUrl } from "@/features/brand-setup/utils/post-helpers";
import { PostDetailDialog } from "@/features/onboarding/components/post-detail-dialog";
import { ApiOnboardingStep } from "@/features/onboarding/config/onboarding-config";
import type { CollectedBrandDataPost } from "@/features/social/collected-posts";

export function ChooseContentStep() {
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const { user } = useAuth();
  const { completeStep, steps, currentStep, flowType } = useBrandSetup();
  const { navigateWithTransition } = useBrandSetupTransition();

  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [detailPost, setDetailPost] = useState<(CollectedBrandDataPost & { accountName?: string }) | null>(null);

  const nextStep = steps.find((s) => s.step === currentStep + 1);
  const nextPath = nextStep?.path ?? steps[steps.length - 1].path;

  const {
    collectedBrandData,
    allPosts,
    isPending,
    isFetching,
    fetchData,
    selectedPostIds,
    isSubmitting,
    hasSelectionPerPage,
    pageSelectionInfo,
    togglePostSelection,
    selectAll,
    clearSelection,
    submitSelection,
    setPageRef,
    scrollToPage,
  } = usePostSelection();

  const handlePrevious = () => {
    navigateWithTransition(getPreviousPathForFlow(pathname ?? "", steps));
  };

  const handleContinue = async () => {
    const success = await submitSelection();
    if (!success) return;

    // Manually updating the onboardingStep
    if (user && flowType === "onboarding") {
      queryClient.setQueryData(["currentUser"], {
        ...user,
        onboardingStep: ApiOnboardingStep.PREFERENCE,
      });
    }

    completeStep(currentStep);
    navigateWithTransition(nextPath);
  };

  return (
    <div className="relative min-h-[calc(100vh-120px)] flex flex-col items-center py-10 mx-auto px-4">
      <div className="fixed top-1/4 -left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-10 mix-blend-screen pointer-events-none" />
      <div className="fixed bottom-1/4 -right-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] -z-10 mix-blend-screen pointer-events-none" />

      {/* Back Button */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="w-full flex justify-start mb-6"
      >
        <Button
          onClick={handlePrevious}
          variant="ghost"
          className="group text-muted-foreground hover:text-foreground transition-all hover:bg-transparent px-0"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back
        </Button>
      </motion.div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full text-center mb-10 space-y-4"
      >
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-2 text-primary shadow-sm border border-primary/20">
          <Sparkles className="w-6 h-6" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Select Brand Content</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Choose representative posts from your connected accounts. We&apos;ll analyze their style, voice, and visual
          identity to train your {BRAND.aiName}.
        </p>
      </motion.div>

      {/* Main Content Area */}
      <div className="w-full relative z-10">
        <AnimatePresence mode="wait">
          {isPending ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center py-10"
            >
              <OrbitLoader className="mb-8" />
              <h3 className="text-2xl font-semibold tracking-tight">Scanning connected profiles</h3>
              <p className="text-muted-foreground mt-2 max-w-sm text-center">
                Fetching your top-performing content and analyzing media assets...
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="w-full"
            >
              {/* Selection toolbar */}
              {allPosts.length > 0 && (
                <div className="flex flex-col gap-2 mb-8">
                  <div className="flex flex-col sm:flex-row justify-between items-end gap-4">
                    <div className="text-sm font-medium text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-md border border-border">
                      Found <span className="text-foreground font-semibold">{allPosts.length}</span>{" "}
                      {allPosts.length === 1 ? "post" : "posts"} across{" "}
                      <span className="text-foreground font-semibold">{collectedBrandData.length}</span>{" "}
                      {collectedBrandData.length === 1 ? "source" : "sources"}
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={clearSelection}
                        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      >
                        Clear All
                      </button>
                      <button
                        onClick={selectAll}
                        className="text-sm font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer"
                      >
                        Select All
                      </button>
                      <div className="w-px h-5 bg-border" />
                      <ViewToggle viewMode={viewMode} onViewModeChange={setViewMode} />
                    </div>
                  </div>
                </div>
              )}

              {allPosts.length === 0 && (
                <EmptyContentState isFetching={isFetching} onRetry={() => fetchData()} onPrevious={handlePrevious} />
              )}

              {/* Posts List */}
              {allPosts.length > 0 && (
                <div className="space-y-8 pb-24">
                  {collectedBrandData.map((pageData, pageIdx) => {
                    const pageInfo = pageSelectionInfo[pageIdx];
                    const pageHasSelection = pageInfo?.hasSelection ?? false;

                    return (
                      <motion.div
                        key={pageData.userPageTokenId || pageIdx}
                        ref={(el) => setPageRef(String(pageData.userPageTokenId || pageIdx), el)}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: pageIdx * 0.1 }}
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <div className="bg-background shadow-sm border border-border p-2.5 rounded-xl flex items-center justify-center">
                            <PlatformIcon platform={pageData.platform || "Unknown"} />
                          </div>
                          <div>
                            <h2 className="text-lg font-bold tracking-tight">
                              {pageData.pageName || pageData.instagramUsername || "Unknown Page"}
                            </h2>
                            <p className="text-xs text-muted-foreground capitalize">
                              {pageData.platform} - {pageData.posts.length} Posts
                            </p>
                          </div>
                          {!pageHasSelection && (
                            <span className="ml-auto text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-500/20">
                              Select at least 1 post
                            </span>
                          )}
                        </div>

                        <LayoutGroup>
                          <AnimatePresence mode="wait">
                            {viewMode === "grid" ? (
                              <div
                                className={
                                  collectedBrandData.length > 1 ? "max-h-[50vh] pb-2 overflow-y-auto" : undefined
                                }
                              >
                                <motion.div
                                  key="grid"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
                                >
                                  {pageData.posts.map((post, postIdx) => {
                                    const postId = generatePostId(post);
                                    return (
                                      <PostCard
                                        key={postId}
                                        post={post}
                                        postId={postId}
                                        isSelected={selectedPostIds.includes(postId)}
                                        animationDelay={postIdx * 0.04}
                                        onToggle={() => togglePostSelection(postId)}
                                        onViewDetails={() =>
                                          setDetailPost({
                                            ...post,
                                            accountName: pageData.pageName || pageData.instagramUsername,
                                          })
                                        }
                                      />
                                    );
                                  })}
                                </motion.div>
                              </div>
                            ) : (
                              <div
                                className={collectedBrandData.length > 1 ? "max-h-[60vh] overflow-y-auto" : undefined}
                              >
                                <motion.div
                                  key="list"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="space-y-2"
                                >
                                  {pageData.posts.map((post, postIdx) => {
                                    const postId = generatePostId(post);
                                    return (
                                      <PostRow
                                        key={postId}
                                        post={post}
                                        postId={postId}
                                        isSelected={selectedPostIds.includes(postId)}
                                        animationDelay={postIdx * 0.05}
                                        accountName={pageData.pageName || pageData.instagramUsername}
                                        onToggle={() => togglePostSelection(postId)}
                                        onViewDetails={() =>
                                          setDetailPost({
                                            ...post,
                                            accountName: pageData.pageName || pageData.instagramUsername,
                                          })
                                        }
                                      />
                                    );
                                  })}
                                </motion.div>
                              </div>
                            )}
                          </AnimatePresence>
                        </LayoutGroup>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* View Details Dialog */}
      <PostDetailDialog
        post={detailPost ? { ...detailPost, mediaUrl: parseMediaUrl(detailPost.mediaUrl) || "" } : null}
        open={!!detailPost}
        onOpenChange={(open) => !open && setDetailPost(null)}
      />

      {/* Sticky Floating Action Bar */}
      {allPosts.length > 0 && !isPending && (
        <FloatingActionBar
          selectedCount={selectedPostIds.length}
          hasSelectionPerPage={hasSelectionPerPage}
          pageSelectionInfo={pageSelectionInfo}
          isSubmitting={isSubmitting}
          onScrollToPage={scrollToPage}
          onContinue={handleContinue}
        />
      )}
    </div>
  );
}
