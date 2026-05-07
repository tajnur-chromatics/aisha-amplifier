import { CustomReelGeneratorCard } from "./custom-reel-generator-card";
import type { CustomReelGenerator, PaginationInfo } from "../types";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CustomReelGeneratorGridProps {
  reels: CustomReelGenerator[];
  pagination: PaginationInfo;
  onPageChange: (page: number) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  isLoading?: boolean;
}

export function CustomReelGeneratorGrid({
  reels,
  pagination,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  isLoading,
}: CustomReelGeneratorGridProps) {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading reel configurations...</p>
      </div>
    );
  }

  if (!reels || reels.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          No reel generation requested. Create your first one to get started!
        </p>
      </div>
    );
  }

  const showPagination = pagination.totalPages > 1;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reels.map((reel) => (
          <CustomReelGeneratorCard
            key={reel.customReelGeneratorId}
            reel={reel}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      {showPagination && (
        <div className="flex items-center justify-between pt-4 border-t">
          <p className="text-sm text-muted-foreground">
            Page {pagination.currentPage} of {pagination.totalPages} (
            {pagination.totalItems} total)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage <= 1}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage >= pagination.totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
