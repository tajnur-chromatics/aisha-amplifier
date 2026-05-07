"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInstagramPosts } from "@/features/social/collected-posts/hooks/use-instagram-posts";
import type { InstagramPost } from "@/features/social/collected-posts/types";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { useConnectionStatus } from "@/features/social-connections/facebook/hooks/use-connection-status";
import PageSelector from "@/features/social-studio/collected-posts/components/page-selector";
import { usePersistedPageSelection } from "@/features/social-studio/collected-posts/hooks/use-persisted-page-selection";
import EmptyState from "@/features/social-studio/facebook-instagram/components/posts/empty-state";
import InstagramPostCard from "@/features/social-studio/facebook-instagram/components/posts/instagram-post-card";

export default function CollectedInstagramPostsContainer() {
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 10;
  const router = useRouter();

  const connectionStatus = useConnectionStatus();
  const connectedPages = useConnectedPages();

  const [selectedPageId, setSelectedPageId, selectedPage] = usePersistedPageSelection(
    "collected-ig-page",
    connectedPages.data,
  );

  const userPageTokenId = selectedPageId;
  const instagramUsername = selectedPage?.instagramUsername;

  // Redirect to onboarding if not connected
  useEffect(() => {
    if (!connectionStatus.isLoading && !connectionStatus.data?.platformUserId) {
      router.push("/social-studio/facebook-instagram/onboarding");
    }
  }, [connectionStatus.isLoading, connectionStatus.data, router]);

  const { data, isLoading, isError } = useInstagramPosts({
    pageNumber,
    pageSize,
    userPageTokenId: userPageTokenId || 0,
    enabled: !!userPageTokenId,
  });

  const posts = data?.data || [];
  const pagination = data?.pagination;

  const handlePreviousPage = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (pageNumber > 1) {
      setPageNumber(pageNumber - 1);
    }
  };

  const handleNextPage = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (pagination && pageNumber < pagination.totalPages) {
      setPageNumber(pageNumber + 1);
    }
  };

  if (connectionStatus.isLoading || connectedPages.isLoading || isLoading) {
    return (
      <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-6">
          <Skeleton className="h-10 w-80 mb-6" />
          <Skeleton className="h-12 w-55 mb-6 rounded-full" />
        </div>
        <div className="w-full flex flex-col items-center">
          <div className="w-full max-w-[680px] space-y-4 px-2 sm:px-0">
            {[1, 2, 3].map((i) => (
              <InstagramPostCard key={i} post={{} as InstagramPost} isLoading={true} username="" />
            ))}
          </div>
        </div>
      </div>
    );
  }
  if (!userPageTokenId || !instagramUsername) {
    return (
      <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
        <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Collected Instagram Posts</h1>
        <EmptyState type="no-data" platform="instagram" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
        <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Collected Instagram Posts</h1>
        <EmptyState type="no-data" platform="instagram" />
      </div>
    );
  }

  if (!posts || posts.length === 0) {
    return (
      <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
        <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Collected Instagram Posts</h1>
        {pagination?.totalItems === 0 ? (
          <EmptyState type="no-data" platform="instagram" />
        ) : (
          <EmptyState type="no-posts" platform="instagram" />
        )}
      </div>
    );
  }

  const instaPageLink = selectedPage?.instagramUsername
    ? `https://www.instagram.com/${selectedPage.instagramUsername}/`
    : "";

  return (
    <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Collected Instagram Posts
        </h1>
        <Link
          href={instaPageLink}
          target="_blank"
          rel="noopener noreferrer"
          className="text-center
            px-4 py-2 sm:px-5 sm:py-2.5
            rounded-full
            text-white font-medium
            bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700
            transition-all duration-200
          "
        >
          View Instagram Page
        </Link>
      </div>

      <div className="mb-4 sm:mb-6">
        <PageSelector
          connectedPages={connectedPages.data}
          selectedPageId={selectedPageId}
          onPageChange={(pageId) => {
            setSelectedPageId(pageId);
            setPageNumber(1); // Reset to first page when switching pages
          }}
          isLoading={connectedPages.isLoading}
          label="Instagram Page"
        />
      </div>

      <div className="w-full flex flex-col items-center">
        <div className="w-full max-w-[680px] space-y-4 px-2 sm:px-0">
          {posts.map((post: InstagramPost) => (
            <InstagramPostCard key={post.instagramPostDataId} post={post} username={instagramUsername} />
          ))}
        </div>

        {pagination && pagination.totalPages > 1 && (
          <div className="w-full max-w-[680px] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0 py-4 px-2 sm:px-0">
            <div className="text-xs sm:text-sm text-muted-foreground text-center sm:text-left">
              Page {pagination.currentPage} of {pagination.totalPages}
              <span className="ml-2">({pagination.totalItems} total posts)</span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePreviousPage} disabled={pageNumber === 1}>
                <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Previous</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleNextPage}
                disabled={pageNumber === pagination.totalPages}
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
