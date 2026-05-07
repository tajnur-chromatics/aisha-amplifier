"use client";

import { Funnel, Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { memo, useMemo, useState } from "react";
import Masonry from "react-masonry-css";
import ImageLayer from "@/assets/icons/content-hub-icons/image-layer";
import ImageUp from "@/assets/icons/content-hub-icons/image-up";
import MobileHeart from "@/assets/icons/content-hub-icons/mobile-heart";
import VideoSeries from "@/assets/icons/content-hub-icons/video-series";
import { ScrollToTopButton } from "@/components/common/scroll-to-top-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBrandContext } from "@/context/brand-context";
import {
  ContentHubAnalytics,
  ContentHubAnalyticsParams,
  getAnalyticsId,
} from "@/features/content-hub/types/content-hub-analytics.types";
import {
  ContentHubFilterState,
  decodeFiltersFromParams,
  getDateRangeParams,
  initialContentHubFilterState,
} from "@/features/content-hub/types/content-hub-filter.types";
import { transformAnalyticsToCardData } from "@/features/content-hub/utils/transform-analytics";
import { useContentHubAnalyticsInfinite } from "../../hooks/use-content-hub-analytics-infinite";
import { ContentHubFilterDrawer } from "../ui/content-hub-filter-drawer";
import { FeedFeatureCard } from "../ui/feed-feature-card";
import { FeedFeatureCardSkeleton } from "../ui/feed-feature-card-skeleton";

// Accounts for ~256px sidebar on md+. Breakpoints are viewport-based (window.innerWidth).
// 1 col on mobile/small tablets, 2 cols on medium screens, 3 cols on wide desktops.
const masonryBreakpoints = {
  default: 3,
  1535: 2,
  1023: 1,
};

// Memoized card wrapper - item reference is stable from React Query cache,
// so existing cards skip re-render when new pages arrive.
const FeedCard = memo(function FeedCard({ item }: { item: ContentHubAnalytics }) {
  const cardData = useMemo(() => transformAnalyticsToCardData(item), [item]);
  return <FeedFeatureCard {...cardData} />;
});

export function ContentHubFeedContainer() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("q") || "";

  const { selectedBrand, isBrandReady } = useBrandContext();
  const brandId = selectedBrand?.brandId;

  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);

  const baseParams = { BrandId: brandId, PageNumber: 1, PageSize: 12 };

  // Parse URL params to get initial filter state
  const getInitialFilterState = (): ContentHubFilterState => {
    return decodeFiltersFromParams(searchParams);
  };

  // Parse URL params to get initial API params (excluding UserPrompt - derived at query time)
  const getInitialApiParams = (): ContentHubAnalyticsParams => {
    const urlFilters = decodeFiltersFromParams(searchParams);
    const apiParams: ContentHubAnalyticsParams = { ...baseParams };

    // Map URL filters to API params
    if (urlFilters.platforms.length > 0) {
      apiParams.Platforms = urlFilters.platforms;
    }
    if (urlFilters.userPageTokenIds.length > 0) {
      apiParams.UserPageTokenIds = urlFilters.userPageTokenIds;
    }
    if (urlFilters.sentiments.length > 0) {
      apiParams.Sentiments = urlFilters.sentiments;
    }
    if (urlFilters.contentTypes.length > 0) {
      apiParams.ContentTypes = urlFilters.contentTypes;
    }

    // Date range
    const { startDate, endDate } = getDateRangeParams(urlFilters.dateRange);
    if (startDate) apiParams.StartDate = startDate;
    if (endDate) apiParams.EndDate = endDate;

    // Quick action params from landing page cards
    const topTen = searchParams.get("TopTenPercentByEngagement");
    const aboveAvgReach = searchParams.get("AboveAverageReach");
    const highVirality = searchParams.get("HighVirality");

    if (topTen === "true") apiParams.TopTenPercentByEngagement = true;
    if (aboveAvgReach === "true") apiParams.AboveAverageReach = true;
    if (highVirality === "true") apiParams.HighVirality = true;

    return apiParams;
  };

  const [filterState, setFilterState] = useState<ContentHubFilterState>(getInitialFilterState);
  const [params, setParams] = useState<ContentHubAnalyticsParams>(getInitialApiParams);

  // Merge filter params with live search query - avoids useEffect → setParams render cascade.
  // searchQuery is read directly from URL so it's always current without extra state.
  const queryParams = useMemo(
    () => (isBrandReady ? { ...params, BrandId: brandId, UserPrompt: searchQuery || undefined } : undefined),
    [isBrandReady, params, brandId, searchQuery],
  );

  // Fetch analytics data with infinite scroll
  // Only fetch when brand context has synced with URL to avoid stale brand API calls
  const { analytics, totalCount, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, error } =
    useContentHubAnalyticsInfinite(queryParams);

  // Map ContentHubFilterState to ContentHubAnalyticsParams
  const mapFiltersToParams = (filters: ContentHubFilterState): ContentHubAnalyticsParams => {
    const newParams: ContentHubAnalyticsParams = {
      ...baseParams,
      UserPrompt: searchQuery || undefined,
    };

    // Map platforms (array of integers: 0=Facebook, 1=Instagram, 2=TikTok)
    if (filters.platforms.length > 0) {
      newParams.Platforms = filters.platforms;
    }

    // Map user page token IDs for profile filtering
    if (filters.userPageTokenIds.length > 0) {
      newParams.UserPageTokenIds = filters.userPageTokenIds;
    }

    // Map sentiments (array of strings: "Negative", "Positive", "Neutral", "Mixed")
    if (filters.sentiments.length > 0) {
      newParams.Sentiments = filters.sentiments;
    }

    // Map content types (array of strings: "image", "reel") - don't send for "All"
    if (filters.contentTypes.length > 0) {
      newParams.ContentTypes = filters.contentTypes;
    }

    // Map date range to StartDate/EndDate
    const { startDate, endDate } = getDateRangeParams(filters.dateRange);
    if (startDate) newParams.StartDate = startDate;
    if (endDate) newParams.EndDate = endDate;

    return newParams;
  };

  const handleApplyFilters = () => {
    const newParams = mapFiltersToParams(filterState);
    setParams(newParams);
    setIsFilterSheetOpen(false);
  };

  const handleResetFilters = () => {
    setFilterState(initialContentHubFilterState);
    setParams({ ...baseParams });
    setIsFilterSheetOpen(false);
  };

  // Count active filters for badge
  const activeFilterCount =
    [...filterState.platforms, ...filterState.userPageTokenIds, ...filterState.sentiments, ...filterState.contentTypes]
      .length + (filterState.dateRange !== "all-time" ? 1 : 0);

  // Determine which quick filter is active
  const getActiveQuickFilter = (): string | null => {
    if (params.TopTenPercentByEngagement) return "best-performing";
    if (params.ContentTypes?.length === 1 && params.ContentTypes[0] === "reel" && !params.AboveAverageReach)
      return "reels";
    if (params.ContentTypes?.length === 1 && params.ContentTypes[0] === "image" && params.AboveAverageReach)
      return "most-viewed";
    if (params.HighVirality) return "high-converting";
    return null;
  };

  const activeQuickFilter = getActiveQuickFilter();

  // True only when a filter has actually been APPLIED (not just selected in the drawer).
  // Derived from `params` (applied) rather than `filterState` (pending drawer selection).
  const hasActiveFilter =
    Boolean(params.Platforms?.length) ||
    Boolean(params.UserPageTokenIds?.length) ||
    Boolean(params.Sentiments?.length) ||
    Boolean(params.ContentTypes?.length) ||
    Boolean(params.StartDate) ||
    Boolean(params.EndDate) ||
    Boolean(params.TopTenPercentByEngagement) ||
    Boolean(params.AboveAverageReach) ||
    Boolean(params.HighVirality) ||
    Boolean(searchQuery);

  // Sort by most recent first
  const sortedAnalytics = useMemo(
    () => [...analytics].sort((a, b) => new Date(b.postedOn ?? 0).getTime() - new Date(a.postedOn ?? 0).getTime()),
    [analytics],
  );

  return (
    <>
      <ScrollToTopButton />
      <div className="pb-5">
        <div className="rounded-3xl px-5 py-4 mb-5 bg-card dark:bg-white/5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h1 className="text-2xl font-medium">Content Hub</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground mr-1">Quick filters:</span>
            <button
              data-testid="quick-filter-best-performing"
              onClick={() =>
                setParams(
                  activeQuickFilter === "best-performing"
                    ? baseParams
                    : {
                        ...baseParams,
                        TopTenPercentByEngagement: true,
                      },
                )
              }
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors text-sm cursor-pointer ${
                activeQuickFilter === "best-performing"
                  ? "bg-primary text-white"
                  : "bg-white/50 dark:bg-white/10 hover:bg-white/70 dark:hover:bg-white/20"
              }`}
            >
              <ImageUp
                className={`h-4 w-4 ${activeQuickFilter === "best-performing" ? "text-white" : "text-primary"}`}
              />
              <span>Best Performing</span>
            </button>
            <button
              data-testid="quick-filter-reels"
              onClick={() =>
                setParams(
                  activeQuickFilter === "reels"
                    ? baseParams
                    : {
                        ...baseParams,
                        ContentTypes: ["reel"],
                      },
                )
              }
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors text-sm cursor-pointer ${
                activeQuickFilter === "reels"
                  ? "bg-primary text-white"
                  : "bg-white/50 dark:bg-white/10 hover:bg-white/70 dark:hover:bg-white/20"
              }`}
            >
              <VideoSeries className={`h-4 w-4 ${activeQuickFilter === "reels" ? "text-white" : "text-primary"}`} />
              <span>Reels / Shorts</span>
            </button>
            <button
              data-testid="quick-filter-most-viewed"
              onClick={() =>
                setParams(
                  activeQuickFilter === "most-viewed"
                    ? baseParams
                    : {
                        ...baseParams,
                        ContentTypes: ["image"],
                        AboveAverageReach: true,
                      },
                )
              }
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors text-sm cursor-pointer ${
                activeQuickFilter === "most-viewed"
                  ? "bg-primary text-white"
                  : "bg-white/50 dark:bg-white/10 hover:bg-white/70 dark:hover:bg-white/20"
              }`}
            >
              <ImageLayer
                className={`h-4 w-4 ${activeQuickFilter === "most-viewed" ? "text-white" : "text-primary"}`}
              />
              <span>Most Viewed</span>
            </button>
            <button
              data-testid="quick-filter-high-converting"
              onClick={() =>
                setParams(
                  activeQuickFilter === "high-converting"
                    ? baseParams
                    : {
                        ...baseParams,
                        HighVirality: true,
                      },
                )
              }
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors text-sm cursor-pointer ${
                activeQuickFilter === "high-converting"
                  ? "bg-primary text-white"
                  : "bg-white/50 dark:bg-white/10 hover:bg-white/70 dark:hover:bg-white/20"
              }`}
            >
              <MobileHeart
                className={`h-4 w-4 ${activeQuickFilter === "high-converting" ? "text-white" : "text-primary"}`}
              />
              <span>High Converting</span>
            </button>
          </div>
        </div>

        <div className="rounded-none lg:rounded-2xl bg-transparent p-0 lg:bg-white/20 lg:dark:bg-white/5 lg:p-5 overflow-hidden">
          <div className="rounded-2xl p-5 lg:p-0 bg-white/20 dark:bg-white/5 lg:bg-transparent dark:lg:bg-transparent">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                {isLoading || !isBrandReady ? (
                  <Skeleton className="h-7 w-28 mb-2" />
                ) : hasActiveFilter ? (
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-normal text-xl">{totalCount}</span>
                    <span className="text-muted-foreground text-xl">Result{totalCount !== 1 ? "s" : ""}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-normal text-xl">Showing All</span>
                  </div>
                )}
                {searchQuery && (
                  <p className="text-sm">
                    <span className="text-muted-foreground">Searching for: </span>
                    &ldquo;{searchQuery}&rdquo;
                  </p>
                )}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    data-testid="filter-button"
                    className="relative bg-black/5 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20 text-foreground dark:text-white"
                    onClick={() => setIsFilterSheetOpen(true)}
                  >
                    <Funnel />
                    {activeFilterCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs font-medium bg-primary text-white rounded-full">
                        {activeFilterCount}
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {(isLoading || !isBrandReady) && (
            <Masonry breakpointCols={masonryBreakpoints} className="flex -ml-5 my-5" columnClassName="pl-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="mb-5">
                  <FeedFeatureCardSkeleton />
                </div>
              ))}
            </Masonry>
          )}

          {/* Error State */}
          {error && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <p className="text-destructive mb-2">Failed to load analytics</p>
                <p className="text-sm text-muted-foreground">{error.message}</p>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && isBrandReady && !error && analytics.length === 0 && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <p className="text-muted-foreground">No analytics found</p>
                <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search criteria</p>
              </div>
            </div>
          )}

          {/* Feed Cards Grid */}
          {!isLoading && !error && sortedAnalytics.length > 0 && (
            <Masonry breakpointCols={masonryBreakpoints} className="flex -ml-5 my-5" columnClassName="pl-5">
              {sortedAnalytics.map((item) => (
                <div key={`${item.platformType}-${getAnalyticsId(item)}`} className="mb-5">
                  <FeedCard item={item} />
                </div>
              ))}
            </Masonry>
          )}

          {/* Load More button - SIMPLE, NO INFINITE SCROLL */}
          {!isLoading && !isFetchingNextPage && hasNextPage && (
            <div className="flex justify-center py-4">
              <Button
                data-testid="load-more-button"
                variant="outline"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                Load More
              </Button>
            </div>
          )}

          {/* Loading indicator */}
          {isFetchingNextPage && (
            <div className="flex items-center justify-center py-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading more...
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Filter Sheet */}
      <ContentHubFilterDrawer
        open={isFilterSheetOpen}
        onOpenChange={setIsFilterSheetOpen}
        filters={filterState}
        onFiltersChange={setFilterState}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
      />
    </>
  );
}
