import { CustomPostGeneratorCard } from "./custom-post-generator-card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CustomPostGenerator, PaginationInfo } from "../types";
import { CustomPostGeneratorGridSkeleton } from "./custom-post-generator-grid-skeleton";

interface CustomPostGeneratorGridProps {
  posts: CustomPostGenerator[];
  pagination: PaginationInfo;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export function CustomPostGeneratorGrid({
  posts,
  pagination,
  isLoading,
  onPageChange,
  onView,
  onEdit,
  onDelete,
}: CustomPostGeneratorGridProps) {
  const { currentPage, totalPages } = pagination;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: posts?.length || 2 }).map((_, i) => (
          <div key={i}>
            <CustomPostGeneratorGridSkeleton />
          </div>
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">
          No post configurations found
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Create your first custom post configuration to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <CustomPostGeneratorCard
            key={post.customPostGeneratorId}
            post={post}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={page === currentPage ? "default" : "outline"}
                size="sm"
                onClick={() => onPageChange(page)}
                className="min-w-9"
              >
                {page}
              </Button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}
