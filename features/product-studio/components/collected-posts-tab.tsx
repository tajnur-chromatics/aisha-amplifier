"use client";

import { ChevronLeft, Database, Loader2, RefreshCw, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { ScrollToTopButton } from "@/components/common/scroll-to-top-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBrandContext } from "@/context/brand-context";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import { useFacebookPostsInfinite } from "@/features/social/collected-posts/hooks/use-facebook-posts-infinite";
import { useInstagramPostsInfinite } from "@/features/social/collected-posts/hooks/use-instagram-posts-infinite";
import { useTikTokPostsInfinite } from "@/features/social/collected-posts/hooks/use-tiktok-posts-infinite";
import type { PageDataPlatform } from "@/features/social/collected-posts/services/collected-posts.service";
import type { FacebookPost, InstagramPost, TikTokPost } from "@/features/social/collected-posts/types";
import { useConnectionStatus } from "@/features/social-connections/facebook/hooks/use-connection-status";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import { PlatformSelector } from "@/features/social-studio/auto-generated-posts/components/platform-selector";
import PageSelector from "@/features/social-studio/collected-posts/components/page-selector";
import { usePersistedPageSelection } from "@/features/social-studio/collected-posts/hooks/use-persisted-page-selection";
import EmptyState from "@/features/social-studio/facebook-instagram/components/posts/empty-state";
import KnowledgeBankFacebookPostCard from "@/features/social-studio/knowledge-bank/components/knowledge-bank-facebook-post-card";
import KnowledgeBankInstagramPostCard from "@/features/social-studio/knowledge-bank/components/knowledge-bank-instagram-post-card";
import KnowledgeBankTikTokPostCard from "@/features/social-studio/tiktok/components/knowledge-bank-tiktok-post-card";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import { PagePostCollectionView } from "./page-post-collection-view";

type PlatformType = "facebook" | "instagram" | "tiktok";

const VALID_PAGE_PLATFORMS: PlatformType[] = ["facebook", "instagram", "tiktok"];

const isValidPagePlatform = (value: string | null): value is PageDataPlatform =>
  !!value && (VALID_PAGE_PLATFORMS as string[]).includes(value);

export function CollectedPostsTab() {
  const searchParams = useSearchParams();
  const platformParam = searchParams.get("platform");
  const urlPlatform = isValidPagePlatform(platformParam) ? platformParam : null;

  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType>(urlPlatform ?? "facebook");
  const [showCollectionView, setShowCollectionView] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { selectedBrand, isBrandReady } = useBrandContext();

  // Sync state when URL platform param changes (deep links, back/forward, post-connect redirect)
  useEffect(() => {
    if (urlPlatform && urlPlatform !== selectedPlatform) {
      setSelectedPlatform(urlPlatform);
    }
    // Intentionally omit selectedPlatform - including it causes circular sync:
    // state change -> URL update -> urlPlatform change -> state change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlPlatform]);

  const selectPlatform = useCallback(
    (platform: PlatformType) => {
      setSelectedPlatform(platform);
      const params = new URLSearchParams(searchParams.toString());
      params.set("platform", platform);
      params.delete("pageTokenId");
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  // Meta (FB/IG) connection
  const connectionStatus = useConnectionStatus();
  const connectedPagesQuery = useConnectedPages(isBrandReady ? selectedBrand?.brandId : undefined);

  const connectedPages = useMemo(() => {
    if (!connectedPagesQuery.data) return undefined;
    return connectedPagesQuery.data.flatMap((token) => token.connectedPages);
  }, [connectedPagesQuery.data]);

  const hasFacebookPages =
    connectedPages?.some((p) => p.loginMethod !== "instagram" && p.loginMethod !== "tiktok") ?? false;
  const hasInstagramAccounts = connectedPages?.some((p) => !!p.instagramUserId) ?? false;

  // TikTok connection
  const { data: tiktokConnectionStatus, isLoading: isTikTokLoading } = useTikTokConnectionStatus();

  const tiktokConnectedPages = useMemo(
    () => connectedPages?.filter((p) => p.loginMethod === "tiktok" && p.isConnected),
    [connectedPages],
  );
  const isTikTokConnected = !!(
    tiktokConnectionStatus?.isConnected ||
    (tiktokConnectedPages && tiktokConnectedPages.length > 0)
  );

  // Auto-select first available platform when current selection is disabled
  useEffect(() => {
    if (!connectedPages) return;
    const isDisabled =
      (selectedPlatform === "facebook" && !hasFacebookPages) ||
      (selectedPlatform === "instagram" && !hasInstagramAccounts) ||
      (selectedPlatform === "tiktok" && !isTikTokConnected);
    if (!isDisabled) return;
    if (hasFacebookPages) selectPlatform("facebook");
    else if (hasInstagramAccounts) selectPlatform("instagram");
    else if (isTikTokConnected) selectPlatform("tiktok");
    // Intentionally omit selectPlatform - it's a useCallback with router/pathname deps;
    // including it would re-run this effect on navigation, causing unexpected platform switches
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectedPages, hasFacebookPages, hasInstagramAccounts, isTikTokConnected, selectedPlatform]);

  const disabledPlatforms = useMemo(() => {
    const disabled: PlatformType[] = [];
    if (!hasFacebookPages) disabled.push("facebook");
    if (!hasInstagramAccounts) disabled.push("instagram");
    if (!isTikTokConnected) disabled.push("tiktok");
    return disabled;
  }, [hasFacebookPages, hasInstagramAccounts, isTikTokConnected]);

  const facebookConnectedPages = useMemo(
    () => connectedPages?.filter((p) => p.loginMethod !== "instagram" && p.loginMethod !== "tiktok"),
    [connectedPages],
  );
  const instagramConnectedPages = useMemo(() => connectedPages?.filter((p) => !!p.instagramUserId), [connectedPages]);

  // Separate page selections for FB/IG/TikTok
  const [facebookPageId, setFacebookPageId, facebookPage] = usePersistedPageSelection(
    "kb-fb-page",
    facebookConnectedPages,
  );
  const [instagramPageId, setInstagramPageId, instagramPage] = usePersistedPageSelection(
    "kb-ig-page",
    instagramConnectedPages,
  );
  const [tiktokPageId, setTiktokPageId, tiktokPage] = usePersistedPageSelection("kb-tt-page", tiktokConnectedPages);

  const tiktokDisplayName = tiktokPage?.pageName || tiktokConnectionStatus?.displayName;
  const tiktokAvatarUrl = tiktokPage?.pageProfilePicUrl || tiktokConnectionStatus?.avatarUrl;

  const selectedPageId =
    selectedPlatform === "facebook"
      ? facebookPageId
      : selectedPlatform === "instagram"
        ? instagramPageId
        : tiktokPageId;
  const setSelectedPageId =
    selectedPlatform === "facebook"
      ? setFacebookPageId
      : selectedPlatform === "instagram"
        ? setInstagramPageId
        : setTiktokPageId;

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
    userTikTokTokenId: tiktokPageId || tiktokConnectionStatus?.userTikTokTokenId || 0,
    enabled: selectedPlatform === "tiktok" && !!(tiktokPageId || tiktokConnectionStatus?.userTikTokTokenId),
  });

  const currentQuery =
    selectedPlatform === "facebook" ? facebookQuery : selectedPlatform === "instagram" ? instagramQuery : tiktokQuery;

  const posts = currentQuery.data || [];
  const isLoading = currentQuery.isLoading;
  const isError = currentQuery.isError;
  const pagination = currentQuery.pagination;

  const observerTarget = useInfiniteScroll<HTMLOutputElement>({
    onLoadMore: () => currentQuery.fetchNextPage(),
    hasMore: !!currentQuery.hasNextPage,
    isLoading: currentQuery.isFetchingNextPage,
  });

  // Platform display info
  const platformInfo: Record<
    PlatformType,
    {
      pageName: string;
      pageLink: string;
      icon: typeof FacebookLogo;
      avatarUrl?: string;
    }
  > = {
    facebook: {
      pageName: facebookPage?.pageName || "",
      pageLink: facebookPage?.pageId ? `https://www.facebook.com/${facebookPage.pageId}` : "",
      icon: FacebookLogo,
    },
    instagram: {
      pageName: instagramPage?.instagramUsername || "",
      pageLink: instagramPage?.instagramUsername ? `https://www.instagram.com/${instagramPage.instagramUsername}` : "",
      icon: InstagramLogo,
    },
    tiktok: {
      pageName: tiktokDisplayName || "",
      pageLink: tiktokDisplayName ? `https://www.tiktok.com/${tiktokDisplayName}` : "",
      icon: TikTokLogo,
      avatarUrl: tiktokAvatarUrl,
    },
  };

  const currentPlatformInfo = platformInfo[selectedPlatform];
  const PlatformIcon = currentPlatformInfo.icon;
  const isInitialLoading = connectionStatus.isLoading || connectedPagesQuery.isLoading || isTikTokLoading;

  // Show PagePostCollectionView when user clicks "Collect Data and Train"
  if (showCollectionView && selectedBrand?.brandId && selectedPageId) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex gap-4 items-center justify-between mb-3 shrink-0">
          <PlatformSelector
            selectedPlatform={selectedPlatform}
            onPlatformChange={selectPlatform}
            disabledPlatforms={disabledPlatforms}
          />
          <Button
            variant="outline"
            onClick={() => setShowCollectionView(false)}
            className="text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Posts
          </Button>
        </div>
        <PagePostCollectionView
          brandId={selectedBrand.brandId}
          userPageTokenId={selectedPageId}
          platform={selectedPlatform as PageDataPlatform}
          onComplete={() => {
            setShowCollectionView(false);
            // Refresh the posts data
            currentQuery.refetch();
          }}
        />
      </div>
    );
  }

  // No Meta account connected
  if (!isInitialLoading && selectedPlatform !== "tiktok" && !isMetaConnected) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex gap-4 items-center justify-between mb-3">
          <PlatformSelector
            selectedPlatform={selectedPlatform}
            onPlatformChange={selectPlatform}
            disabledPlatforms={disabledPlatforms}
          />
        </div>
        <div className="flex-1 rounded-xl bg-white/20 dark:bg-white/10 flex flex-col items-center justify-center p-8">
          <FacebookLogo className="w-16 h-16 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Account Connected</h3>
          <p className="text-muted-foreground text-center max-w-md mb-6">
            Connect your Facebook or Instagram account in Brand Settings to view and manage your collected posts.
          </p>
          <Button onClick={() => router.push(`/brands/${selectedBrand?.brandId}/settings?step=2`)} className="gap-2">
            <FacebookLogo className="w-4 h-4" />
            Go to Brand Settings
          </Button>
        </div>
      </div>
    );
  }

  // Meta connected but no pages linked
  if (!isInitialLoading && selectedPlatform !== "tiktok" && connectedPages && connectedPages.length === 0) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex gap-4 items-center justify-between mb-3">
          <PlatformSelector
            selectedPlatform={selectedPlatform}
            onPlatformChange={selectPlatform}
            disabledPlatforms={disabledPlatforms}
          />
        </div>
        <div className="flex-1 rounded-xl bg-white/20 dark:bg-white/10 flex flex-col items-center justify-center p-8">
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
    );
  }

  // TikTok not connected
  if (!isInitialLoading && selectedPlatform === "tiktok" && !isTikTokConnected) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex gap-4 items-center justify-between mb-3">
          <PlatformSelector
            selectedPlatform={selectedPlatform}
            onPlatformChange={selectPlatform}
            disabledPlatforms={disabledPlatforms}
          />
        </div>
        <div className="flex-1 rounded-xl bg-white/20 dark:bg-white/10 flex flex-col items-center justify-center p-8">
          <TikTokLogo className="w-16 h-16 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">TikTok Not Connected</h3>
          <p className="text-muted-foreground text-center max-w-md mb-6">
            Connect your TikTok account to view and manage your collected posts.
          </p>
          <Button onClick={() => router.push(`/brands/${selectedBrand?.brandId}/settings?step=3`)} className="gap-2">
            <TikTokLogo className="w-4 h-4" />
            Connect TikTok
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <ScrollToTopButton />

      {/* Unified toolbar: platform tabs + page selector + action buttons */}
      <div className="flex gap-3 items-center justify-between mb-3 shrink-0">
        <PlatformSelector
          selectedPlatform={selectedPlatform}
          onPlatformChange={selectPlatform}
          disabledPlatforms={disabledPlatforms}
        />

        <div className="flex items-center gap-2">
          <PageSelector
            connectedPages={
              selectedPlatform === "facebook"
                ? facebookConnectedPages
                : selectedPlatform === "instagram"
                  ? instagramConnectedPages
                  : tiktokConnectedPages
            }
            selectedPageId={selectedPageId}
            onPageChange={(pageId) => setSelectedPageId(pageId)}
            isLoading={connectedPagesQuery.isLoading}
            platform={selectedPlatform}
            showProfilePhoto
          />
          {isInitialLoading ? (
            <>
              <Skeleton className="h-11 w-11 sm:w-20 rounded-full" />
              <Skeleton className="h-11 w-11 sm:w-24 rounded-full" />
            </>
          ) : currentPlatformInfo.pageName ? (
            <>
              {currentPlatformInfo.pageLink && (
                <Link
                  href={currentPlatformInfo.pageLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-11 w-11 sm:w-auto sm:px-4 rounded-full text-sm font-medium glossy bg-white/35 text-secondary-foreground hover:bg-white/60 dark:hover:bg-black/50 backdrop-blur-lg border-t border-l border-white/30 border-r border-b border-white/10 dark:bg-white/5 dark:border-t dark:border-l dark:border-white/20 dark:border-r dark:border-b dark:border-white/5 transition-all"
                >
                  <PlatformIcon className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Visit</span>
                </Link>
              )}
              <button
                onClick={() => setShowCollectionView(true)}
                data-testid="retrain-button"
                className="inline-flex items-center justify-center gap-2 h-11 w-11 sm:w-auto sm:px-4 rounded-full text-sm font-medium glossy bg-white/35 text-secondary-foreground hover:bg-white/60 dark:hover:bg-black/50 backdrop-blur-lg border-t border-l border-white/30 border-r border-b border-white/10 dark:bg-white/5 dark:border-t dark:border-l dark:border-white/20 dark:border-r dark:border-b dark:border-white/5 transition-all cursor-pointer"
              >
                <RefreshCw className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">Retrain</span>
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Posts Container */}
      <div className="flex-1 overflow-y-auto p-5 gap-5 rounded-xl bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 shadow-sm flex flex-col">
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

        {/* Empty State - No data collected yet */}
        {!isLoading &&
          !isInitialLoading &&
          !isError &&
          (!posts || posts.length === 0) &&
          pagination?.totalItems === 0 && (
            <Card className="w-full overflow-hidden rounded-2xl bg-white/40 dark:bg-white/20">
              <div className="py-12 px-4 text-center flex flex-col items-center gap-4">
                <Database className="w-12 h-12 text-muted-foreground" />
                <div className="space-y-1.5 max-w-md">
                  <h3 className="text-lg font-semibold">No posts collected yet</h3>
                  <p className="text-sm text-muted-foreground">
                    Collect data from {currentPlatformInfo.pageName || "this account"} to view past posts and train the
                    AI on your content style.
                  </p>
                </div>
                <Button onClick={() => setShowCollectionView(true)} className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  Collect Data and Train
                </Button>
              </div>
            </Card>
          )}

        {/* Empty State - No posts found (data exists but no posts) */}
        {!isLoading &&
          !isInitialLoading &&
          !isError &&
          (!posts || posts.length === 0) &&
          pagination?.totalItems !== 0 && (
            <EmptyState type="no-posts" platform={selectedPlatform} onCollect={() => setShowCollectionView(true)} />
          )}

        {/* Posts - Masonry Grid */}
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
                        displayName={tiktokDisplayName}
                        avatarUrl={tiktokAvatarUrl}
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

            {/* Load More fallback */}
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
              <div className="text-center text-sm text-muted-foreground py-4">You've reached the end of the posts</div>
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
  );
}
