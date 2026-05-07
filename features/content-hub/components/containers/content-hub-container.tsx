"use client";
import { ChevronRight, Funnel, Search, Wand2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { KeyboardEvent, useState } from "react";
import ImageLayer from "@/assets/icons/content-hub-icons/image-layer";
import ImageUp from "@/assets/icons/content-hub-icons/image-up";
import MobileHeart from "@/assets/icons/content-hub-icons/mobile-heart";
import VideoSeries from "@/assets/icons/content-hub-icons/video-series";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ContentHubFilterState,
  encodeFiltersToParams,
  initialContentHubFilterState,
} from "@/features/content-hub/types/content-hub-filter.types";
import { ContentHubFilterDrawer } from "../ui/content-hub-filter-drawer";

export function ContentHubContainer() {
  const router = useRouter();
  const params = useParams();
  const brandId = params.brandId as string;
  const basePath = `/brands/${brandId}/content-hub`;

  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Filter state using Content Hub specific types
  const [filters, setFilters] = useState<ContentHubFilterState>(initialContentHubFilterState);

  // Navigate to feed with search query and filters
  const handleSearch = () => {
    const params = encodeFiltersToParams(filters);
    if (searchQuery.trim()) {
      params.set("q", searchQuery.trim());
    }
    const queryString = params.toString();
    router.push(`${basePath}/feed${queryString ? `?${queryString}` : ""}`);
  };

  // Handle Enter key press in search input
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleApplyFilters = () => {
    // Just close the drawer - filters are already applied via state
    setIsFilterDrawerOpen(false);
  };

  const handleResetFilters = () => {
    setFilters(initialContentHubFilterState);
  };

  // Count active filters for badge
  const activeFilterCount =
    filters.platforms.length +
    filters.userPageTokenIds.length +
    filters.sentiments.length +
    filters.contentTypes.length +
    (filters.dateRange !== "all-time" ? 1 : 0);

  return (
    <>
      <div className="">
        <div className="w-full max-w-5xl mx-auto flex md:h-[calc(100vh-120px)] flex-col items-center justify-center py-5">
          <div className="max-w-[640] text-center">
            <h1 className="text-2xl md:text-4xl font-semibold mb-2">
              Your all-in-one hub for high-impact content discovery.
            </h1>
            <p className="text-primary">AI finds the best content based on sentiment, trends, and creator insights.</p>
          </div>
          <div className="flex flex-col gap-5 sm:gap-1 sm:flex-row sm:items-center sm:justify-between p-4 rounded-3xl sm:rounded-full bg-white/55 dark:bg-[#252834] w-full mt-12 mb-10">
            <div className="w-full">
              <div className="flex items-center gap-2 w-full">
                <div className="w-12 h-12 p-2 hidden sm:flex items-center rounded-full justify-center bg-[#B1BFDA]/20 dark:bg-[#01020D]/35">
                  <Search className="w-5 h-5" />
                </div>
                <Input
                  placeholder="Search any content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className=" h-10
                      bg-transparent!
                      border-none
                      rounded-full
                      outline-none
                      focus-visible:outline-none
                      focus-visible:ring-0
                      focus-visible:ring-offset-0
                      focus-visible:border-none
                      focus:outline-none
                      focus:ring-0
                      focus:border-none
                      active:outline-none
                      active:ring-0
                      hover:bg-transparent!
                      focus:bg-transparent!
                      shadow-none
                      focus:shadow-none w-full
                    "
                />
              </div>
            </div>
            <div className="">
              <div className="flex items-center justify-between gap-4">
                <Button
                  className="relative rounded-full w-12 h-12 p-2 bg-white/60 dark:dark:bg-[#01020D]/20 hover:bg-white hover:opacity-90 transition-colors"
                  onClick={() => setIsFilterDrawerOpen(true)}
                >
                  <Funnel className="w-5 h-5 " />
                  {activeFilterCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs font-medium bg-primary text-white rounded-full">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
                <Button
                  className="rounded-full bg-primary h-12 py-2 px-3 hover:opacity-90 transition-colors"
                  onClick={handleSearch}
                >
                  <Wand2 className="w-5 h-5" /> Search
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
            <button
              onClick={() => router.push(`${basePath}/feed?TopTenPercentByEngagement=true`)}
              className="cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
            >
              <div className="flex items-center justify-between gap-5 p-4 dark:bg-white/5 bg-card rounded-2xl w-full">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <ImageUp className="text-primary" />{" "}
                    <h3 className="text-lg font-medium">Your Best Performing Content</h3>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Your top posts ranked by interactions + engagement rate.
                  </p>
                </div>
                <div>
                  <ChevronRight />
                </div>
              </div>
            </button>
            <button
              onClick={() => router.push(`${basePath}/feed?contentTypes=reel`)}
              className="cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
            >
              <div className="flex items-center justify-between gap-5 p-4 dark:bg-white/5 bg-card rounded-2xl w-full">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <VideoSeries className="text-primary" />{" "}
                    <h3 className="text-lg font-medium">Most Successful Reels / Short Videos</h3>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Best-performing short-format content from your account.
                  </p>
                </div>
                <div>
                  <ChevronRight />
                </div>
              </div>
            </button>
            <button
              onClick={() => router.push(`${basePath}/feed?contentTypes=image&AboveAverageReach=true`)}
              className="cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
            >
              <div className="flex items-center justify-between gap-5 p-4 dark:bg-white/5 bg-card rounded-2xl w-full">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <ImageLayer className="text-primary" />{" "}
                    <h3 className="text-lg font-medium">Most Viewed Images / Posts</h3>
                  </div>
                  <p className="text-muted-foreground text-sm">Your posts with highest reach or impressions.</p>
                </div>
                <div>
                  <ChevronRight />
                </div>
              </div>
            </button>
            <button
              onClick={() => router.push(`${basePath}/feed?HighVirality=true`)}
              className="cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
            >
              <div className="flex items-center justify-between gap-5 p-4 dark:bg-white/5 bg-card rounded-2xl w-full">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <MobileHeart className="text-primary" />{" "}
                    <h3 className="text-lg font-medium">Highest Converting Content</h3>
                  </div>
                  <p className="text-muted-foreground text-sm">Your top posts for clicks, saves, and traffic.</p>
                </div>
                <div>
                  <ChevronRight />
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <ContentHubFilterDrawer
        open={isFilterDrawerOpen}
        onOpenChange={setIsFilterDrawerOpen}
        filters={filters}
        onFiltersChange={setFilters}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
      />
    </>
  );
}
