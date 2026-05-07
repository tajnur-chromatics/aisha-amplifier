"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFacebookPosts } from "@/features/social/collected-posts/hooks/use-facebook-posts";
import { useInstagramPosts } from "@/features/social/collected-posts/hooks/use-instagram-posts";
import FacebookPostCard from "../posts/facebook-post-card";
import InstagramPostCard from "../posts/instagram-post-card";
import EmptyState from "../posts/empty-state";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PastPostsViewProps {
  platform: "facebook" | "instagram";
  userPageTokenId?: number;
  pageName?: string;
  instagramUsername?: string;
}

export default function PastPostsView({
  platform,
  userPageTokenId,
  pageName,
  instagramUsername,
}: PastPostsViewProps) {
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 10;

  // Use Facebook posts hook
  const {
    data: fbData,
    isLoading: fbLoading,
    isError: fbError,
  } = useFacebookPosts({
    pageNumber,
    pageSize,
    userPageTokenId: userPageTokenId || 0,
    enabled: platform === "facebook" && !!userPageTokenId,
  });

  // Use Instagram posts hook
  const {
    data: igData,
    isLoading: igLoading,
    isError: igError,
  } = useInstagramPosts({
    pageNumber,
    pageSize,
    userPageTokenId: userPageTokenId || 0,
    enabled: platform === "instagram" && !!userPageTokenId,
  });

  const isLoading = platform === "facebook" ? fbLoading : igLoading;
  const isError = platform === "facebook" ? fbError : igError;
  const data = platform === "facebook" ? fbData : igData;
  const posts = data?.data || [];
  const pagination = data?.pagination;

  // Handle pagination
  const handlePreviousPage = () => {
    if (pageNumber > 1) {
      setPageNumber(pageNumber - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination && pageNumber < pagination.totalPages) {
      setPageNumber(pageNumber + 1);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[400px] w-full" />
        ))}
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <EmptyState type="no-data" platform={platform} />
    );
  }

  // No posts
  if (!posts || posts.length === 0) {
    // Check if this is because no data was collected at all
    if (pagination?.totalItems === 0) {
      return <EmptyState type="no-data" platform={platform} />;
    }
    return <EmptyState type="no-posts" platform={platform} />;
  }

  return (
    <div className="w-full flex flex-col items-center">
      {/* Posts List - Constrained width and centered */}
      <div className="w-full max-w-[680px] space-y-4">
        {posts.map((post: any) => {
          if (platform === "facebook") {
            return (
              <FacebookPostCard
                key={post.facebookPostDataId}
                post={post}
                pageName={pageName}
              />
            );
          } else {
            return (
              <InstagramPostCard
                key={post.instagramPostDataId}
                post={post}
                username={instagramUsername || "@username"}
              />
            );
          }
        })}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="w-full max-w-[680px] flex items-center justify-between py-4">
          <div className="text-sm text-muted-foreground">
            Page {pagination.currentPage} of {pagination.totalPages}
            <span className="ml-2">
              ({pagination.totalItems} total posts)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreviousPage}
              disabled={pageNumber === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={pageNumber === pagination.totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}