"use client";

import { Database, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { ScrollToTopButton } from "@/components/common/scroll-to-top-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBrandContext } from "@/context/brand-context";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import { useFacebookPostsInfinite } from "@/features/social/collected-posts/hooks/use-facebook-posts-infinite";
import { useInstagramPostsInfinite } from "@/features/social/collected-posts/hooks/use-instagram-posts-infinite";
import { useTikTokPostsInfinite } from "@/features/social/collected-posts/hooks/use-tiktok-posts-infinite";
import type { FacebookPost, InstagramPost, TikTokPost } from "@/features/social/collected-posts/types";
import { useConnectionStatus } from "@/features/social-connections/facebook/hooks/use-connection-status";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import { PlatformSelector } from "@/features/social-studio/auto-generated-posts/components/platform-selector";
import PageSelector from "@/features/social-studio/collected-posts/components/page-selector";
import { usePersistedPageSelection } from "@/features/social-studio/collected-posts/hooks/use-persisted-page-selection";
import EmptyState from "@/features/social-studio/facebook-instagram/components/posts/empty-state";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import KnowledgeBankTikTokPostCard from "../../tiktok/components/knowledge-bank-tiktok-post-card";
import KnowledgeBankFacebookPostCard from "./knowledge-bank-facebook-post-card";
import KnowledgeBankInstagramPostCard from "./knowledge-bank-instagram-post-card";

type PlatformType = "facebook" | "instagram" | "tiktok";

export default function KnowledgeBankContainer() {
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType>("facebook");
  const router = useRouter();
  const { selectedBrand, isBrandReady } = useBrandContext();

  // Meta (FB/IG) connection
  const connectionStatus = useConnectionStatus();
  const connectedPagesQuery = useConnectedPages(isBrandReady ? selectedBrand?.brandId : undefined);

  // Flatten UserSocialToken[].connectedPages into a flat ConnectedPage[]
  const connectedPages = useMemo(() => {
    if (!connectedPagesQuery.data) return undefined;
    return connectedPagesQuery.data.flatMap((token) => token.connectedPages);
  }, [connectedPagesQuery.data]);

  const hasFacebookPages = connectedPages?.some((p) => p.loginMethod !== "instagram") ?? false;
  const hasInstagramAccounts = connectedPages?.some((p) => !!p.instagramUserId) ?? false;

  // TikTok connection
  const { data: tiktokConnectionStatus, isLoading: isTikTokLoading } = useTikTokConnectionStatus();

  // Auto-select the first available platform when data loads
  useEffect(() => {
    if (!connectedPages) return;
    if (selectedPlatform === "facebook" && !hasFacebookPages) {
      if (hasInstagramAccounts) setSelectedPlatform("instagram");
      else if (tiktokConnectionStatus?.isConnected) setSelectedPlatform("tiktok");
    }
  }, [connectedPages, hasFacebookPages, hasInstagramAccounts, tiktokConnectionStatus, selectedPlatform]);

  // Disable platforms that aren't connected
  const disabledPlatforms = useMemo(() => {
    const disabled: PlatformType[] = [];
    if (!hasFacebookPages) disabled.push("facebook");
    if (!hasInstagramAccounts) disabled.push("instagram");
    if (!tiktokConnectionStatus?.isConnected) disabled.push("tiktok");
    return disabled;
  }, [hasFacebookPages, hasInstagramAccounts, tiktokConnectionStatus]);

  // Separate page selections for FB/IG
  const [facebookPageId, setFacebookPageId, facebookPage] = usePersistedPageSelection("kb-fb-page", connectedPages);
  const [instagramPageId, setInstagramPageId, instagramPage] = usePersistedPageSelection("kb-ig-page", connectedPages);

  // Use the appropriate page selection based on active platform (not needed for TikTok)

  const selectedPageId = selectedPlatform === "facebook" ? facebookPageId : instagramPageId;
  const setSelectedPageId = selectedPlatform === "facebook" ? setFacebookPageId : setInstagramPageId;

  const isMetaConnected = !connectionStatus.isLoading && !!connectionStatus.data?.platformUserId;

  // Fetch posts based on platform
  const facebookQuery = useFacebookPostsInfinite({
    userPageTokenId: facebookPageId || 0,
    enabled: selectedPlatform === "facebook" && !!facebookPageId,
  });

  const instagramQuery = useInstagramPostsInfinite({
    userPageTokenId: instagramPageId || 0,
    enabled: selectedPlatform === "instagram" && !!instagramPageId,
  });

  const tiktokQuery = useTikTokPostsInfinite({
    userTikTokTokenId: tiktokConnectionStatus?.userTikTokTokenId || 0,
    enabled: selectedPlatform === "tiktok" && !!tiktokConnectionStatus?.userTikTokTokenId,
  });

  // Select the appropriate query based on platform
  const currentQuery =
    selectedPlatform === "facebook" ? facebookQuery : selectedPlatform === "instagram" ? instagramQuery : tiktokQuery;

  const posts = currentQuery.data || [];
  const isLoading = currentQuery.isLoading;
  const isError = currentQuery.isError;
  const pagination = currentQuery.pagination;

  // Infinite scroll trigger
  const observerTarget = useInfiniteScroll<HTMLOutputElement>({
    onLoadMore: () => currentQuery.fetchNextPage(),
    hasMore: !!currentQuery.hasNextPage,
    isLoading: currentQuery.isFetchingNextPage,
  });

  // Platform-specific display info
  const platformInfo: Record<
    PlatformType,
    {
      pageName: string;
      pageLink: string;
      buttonText: string;
      icon: typeof FacebookLogo;
      buttonClass: string;
      avatarUrl?: string;
    }
  > = {
    facebook: {
      pageName: facebookPage?.pageName || "",
      pageLink: facebookPage?.pageId ? `https://www.facebook.com/${facebookPage.pageId}` : "",
      buttonText: facebookPage?.pageName ? `Visit ${facebookPage.pageName}` : "Visit Page",
      icon: FacebookLogo,
      buttonClass:
        "border border-info bg-white/20 hover:bg-white/30 dark:bg-white/10 dark:hover:bg-white/[0.15] dark:border-info/80",
    },
    instagram: {
      pageName: instagramPage?.instagramUsername || "",
      pageLink: instagramPage?.instagramUsername ? `https://www.instagram.com/${instagramPage.instagramUsername}` : "",
      buttonText: instagramPage?.instagramUsername ? `Visit @${instagramPage.instagramUsername}` : "Visit Profile",
      icon: InstagramLogo,
      buttonClass:
        "border border-info text-info bg-white/20 hover:bg-white/30 dark:bg-white/10 dark:hover:bg-white/[0.15] dark:border-info/80",
    },
    tiktok: {
      pageName: tiktokConnectionStatus?.displayName || "",
      pageLink: tiktokConnectionStatus?.displayName
        ? `https://www.tiktok.com/@${tiktokConnectionStatus.displayName}`
        : "",
      buttonText: tiktokConnectionStatus?.displayName
        ? `Visit @${tiktokConnectionStatus.displayName}`
        : "Visit Profile",
      icon: TikTokLogo,
      buttonClass:
        "border border-foreground/20 bg-white/20 hover:bg-white/30 dark:bg-white/10 dark:hover:bg-white/[0.15]",
      avatarUrl: tiktokConnectionStatus?.avatarUrl,
    },
  };

  const currentPlatformInfo = platformInfo[selectedPlatform];
  const PlatformIcon = currentPlatformInfo.icon;

  // Check if TikTok is connected
  const isTikTokConnected = tiktokConnectionStatus?.isConnected;

  const isInitialLoading = connectionStatus.isLoading || connectedPagesQuery.isLoading || isTikTokLoading;

  // No Meta account connected — show empty state with link to settings
  if (!isInitialLoading && selectedPlatform !== "tiktok" && !isMetaConnected) {
    return (
      <div className="min-h-screen">
        <div className="container mx-auto pb-5">
          <div className="flex gap-4 items-center justify-between mb-3">
            <PlatformSelector
              selectedPlatform={selectedPlatform}
              onPlatformChange={setSelectedPlatform}
              disabledPlatforms={disabledPlatforms}
            />
          </div>
          <div className="p-5 gap-5 rounded-xl bg-white/20 dark:bg-white/10 flex flex-col items-center justify-center py-16">
            <FacebookLogo className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Account Connected</h3>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              Connect your Facebook or Instagram account in Brand Settings to view and manage your posts in the
              Knowledge Bank.
            </p>
            <Button onClick={() => router.push(`/brands/${selectedBrand?.brandId}/settings?step=2`)} className="gap-2">
              <FacebookLogo className="w-4 h-4" />
              Go to Brand Settings
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Meta connected but no pages linked to this brand
  if (!isInitialLoading && selectedPlatform !== "tiktok" && connectedPages && connectedPages.length === 0) {
    return (
      <div className="min-h-screen">
        <div className="container mx-auto pb-5">
          <div className="flex gap-4 items-center justify-between mb-3">
            <PlatformSelector
              selectedPlatform={selectedPlatform}
              onPlatformChange={setSelectedPlatform}
              disabledPlatforms={disabledPlatforms}
            />
          </div>
          <div className="p-5 gap-5 rounded-xl bg-white/20 dark:bg-white/10 flex flex-col items-center justify-center py-16">
            <Database className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Pages Connected</h3>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              No pages are connected to this brand yet. Connect a page in Brand Settings to start collecting posts.
            </p>
            <Button onClick={() => router.push(`/brands/${selectedBrand?.brandId}/settings?step=3`)} className="gap-2">
              <Database className="w-4 h-4" />
              Go to Brand Settings
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // TikTok not connected state
  if (!isInitialLoading && selectedPlatform === "tiktok" && !isTikTokConnected) {
    return (
      <div className="min-h-screen">
        <div className="container mx-auto pb-5">
          <div className="flex gap-4 items-center justify-between mb-3">
            <PlatformSelector
              selectedPlatform={selectedPlatform}
              onPlatformChange={setSelectedPlatform}
              disabledPlatforms={disabledPlatforms}
            />
          </div>
          <div className="p-5 gap-5 rounded-xl bg-white/20 dark:bg-white/10 flex flex-col items-center justify-center py-16">
            <TikTokLogo className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">TikTok Not Connected</h3>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              Connect your TikTok account to view and manage your posts in the Knowledge Bank.
            </p>
            <Button onClick={() => router.push(`/brands/${selectedBrand?.brandId}/settings?step=3`)} className="gap-2">
              <TikTokLogo className="w-4 h-4" />
              Connect TikTok
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <ScrollToTopButton />
      <div className="container mx-auto pb-5">
        {/* Platform Selector with Page Selector */}
        <div className="flex gap-4 items-center justify-between mb-3">
          <PlatformSelector
            selectedPlatform={selectedPlatform}
            onPlatformChange={setSelectedPlatform}
            disabledPlatforms={disabledPlatforms}
          />

          {/* Page Selector - Only show for FB/IG (TikTok has single account) */}
          {selectedPlatform !== "tiktok" ? (
            <PageSelector
              connectedPages={connectedPages}
              selectedPageId={selectedPageId}
              onPageChange={(pageId) => {
                setSelectedPageId(pageId);
              }}
              isLoading={connectedPagesQuery.isLoading}
              platform={selectedPlatform}
              showProfilePhoto
            />
          ) : (
            // TikTok account display (not a selector, just shows the connected account)
            <div className="flex w-fit items-center gap-3 px-3 py-2 pr-9 sm:pr-3 rounded-full bg-white/35 dark:bg-white/5 backdrop-blur-lg border border-white/30 dark:border-white/20">
              {tiktokConnectionStatus?.avatarUrl && (
                <Image
                  src={tiktokConnectionStatus.avatarUrl ?? ""}
                  alt={tiktokConnectionStatus.displayName ?? ""}
                  width={24}
                  height={24}
                  className="w-6 h-6 rounded-full"
                />
              )}
              <span className="text-sm font-medium">@{tiktokConnectionStatus?.displayName}</span>
            </div>
          )}
        </div>

        {/* Posts Container */}
        <div className="p-5 gap-5 rounded-xl bg-white/20 dark:bg-white/10 flex flex-col">
          {/* Collected Posts Label & Visit Page Button Row */}
          {(isLoading || isInitialLoading || currentPlatformInfo.pageName) && (
            <div className="flex items-center justify-between gap-4">
              {isLoading || isInitialLoading ? (
                <>
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-[2.75rem] w-52 rounded-full" />
                </>
              ) : (
                <>
                  <span className="text-sm text-muted-foreground">
                    Viewing posts for:{" "}
                    <span className="font-medium text-foreground">
                      {selectedPlatform === "tiktok" ? "@" : ""}
                      {currentPlatformInfo.pageName}
                    </span>
                  </span>
                  {currentPlatformInfo.pageLink && (
                    <Link
                      href={currentPlatformInfo.pageLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 px-4 py-3 h-[2.75rem] rounded-full text-[0.875rem] font-medium leading-none transition-colors ${currentPlatformInfo.buttonClass}`}
                    >
                      <PlatformIcon className="w-5 h-5" />
                      <span>{currentPlatformInfo.buttonText}</span>
                    </Link>
                  )}
                </>
              )}
            </div>
          )}

          {/* Loading State */}
          {(isLoading || isInitialLoading) && (
            <div className="columns-1 lg:columns-2 xl:columns-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="break-inside-avoid mb-6">
                  <div className="bg-white dark:bg-white/10 rounded-2xl min-h-[400px]">
                    <div className="p-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <div className="space-y-2">
                          <Skeleton className="h-3 w-24" />
                          <Skeleton className="h-2 w-16" />
                        </div>
                      </div>
                      <div className="space-y-2 pt-2">
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-4/5" />
                        <Skeleton className="h-3 w-3/5" />
                      </div>
                      <Skeleton className="h-48 w-full mt-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!isLoading && !isInitialLoading && isError && <EmptyState type="no-data" platform={selectedPlatform} />}

          {/* Empty State */}
          {!isLoading && !isInitialLoading && !isError && (!posts || posts.length === 0) && (
            <div>
              {pagination?.totalItems === 0 ? (
                <EmptyState type="no-data" platform={selectedPlatform} />
              ) : (
                <EmptyState type="no-posts" platform={selectedPlatform} />
              )}
            </div>
          )}

          {/* Posts List - Masonry Grid */}
          {!isLoading && !isInitialLoading && !isError && posts && posts.length > 0 && (
            <div className="space-y-6">
              <div className="columns-1 lg:columns-2 xl:columns-3 gap-6">
                {posts.map((post: FacebookPost | InstagramPost | TikTokPost) => {
                  if (selectedPlatform === "facebook") {
                    return (
                      <div key={(post as FacebookPost).facebookPostDataId} className="break-inside-avoid mb-6">
                        <KnowledgeBankFacebookPostCard post={post as FacebookPost} pageName={facebookPage?.pageName} />
                      </div>
                    );
                  } else if (selectedPlatform === "instagram") {
                    return (
                      <div key={(post as InstagramPost).instagramPostDataId} className="break-inside-avoid mb-6">
                        <KnowledgeBankInstagramPostCard
                          post={post as InstagramPost}
                          username={instagramPage?.instagramUsername}
                        />
                      </div>
                    );
                  } else {
                    return (
                      <div key={(post as TikTokPost).tikTokPostDataId} className="break-inside-avoid mb-6">
                        <KnowledgeBankTikTokPostCard
                          post={post as TikTokPost}
                          displayName={tiktokConnectionStatus?.displayName}
                          avatarUrl={tiktokConnectionStatus?.avatarUrl}
                        />
                      </div>
                    );
                  }
                })}
              </div>

              {/* Infinite scroll trigger */}
              <output
                ref={observerTarget}
                className="h-10 flex items-center justify-center"
                aria-live="polite"
                aria-label="Loading more posts"
              >
                {currentQuery.isFetchingNextPage && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading more posts...
                  </div>
                )}
              </output>

              {/* Load More button as fallback */}
              {!currentQuery.isFetchingNextPage && currentQuery.hasNextPage && (
                <div className="flex justify-center py-4">
                  <Button
                    variant="outline"
                    onClick={() => currentQuery.fetchNextPage()}
                    disabled={currentQuery.isFetchingNextPage}
                  >
                    Load More
                  </Button>
                </div>
              )}

              {/* End message */}
              {!currentQuery.hasNextPage && posts.length > 0 && (
                <div className="text-center text-sm text-muted-foreground py-4">
                  You've reached the end of the posts
                </div>
              )}

              {/* Summary */}
              {pagination && (
                <div className="text-center text-sm text-muted-foreground py-2">
                  Showing {posts.length} of {pagination.totalItems} posts
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
