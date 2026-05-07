"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent } from "@/components/ui/sheet";
import { FilterSection } from "@/features/engagement-center/components/filter-section";
import { FilterState } from "@/features/engagement-center/types/aisha-comment-types";

interface FilterSheetProps {
  isFilterOpen: boolean;
  setIsFilterOpen: (open: boolean) => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onResetFilters: () => void;
  commentsCount: number;
  connectedPlatforms?: Set<string>;
}

export function FilterSheet({
  isFilterOpen,
  setIsFilterOpen,
  filters,
  onFiltersChange,
  onResetFilters,
  commentsCount,
  connectedPlatforms,
}: FilterSheetProps) {
  return (
    <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
      <SheetContent side="left" className="w-[85%] max-w-md p-0 [&>button]:hidden">
        <div className="overflow-y-auto h-full">
          <FilterSection
            filters={filters}
            onFiltersChange={onFiltersChange}
            onResetFilters={onResetFilters}
            commentsCount={commentsCount}
            connectedPlatforms={connectedPlatforms}
            closeButton={
              <SheetClose asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </Button>
              </SheetClose>
            }
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
