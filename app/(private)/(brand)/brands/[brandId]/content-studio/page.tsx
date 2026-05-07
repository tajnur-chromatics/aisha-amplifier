"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet";
import { ContentStudioFilterBar } from "@/features/content-studio/components/content-studio-filter-bar";
import { ContentStudioGrid } from "@/features/content-studio/components/content-studio-grid";
import { ContentStudioHeader } from "@/features/content-studio/components/content-studio-header";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { UnscheduledContentContainer } from "@/features/content-studio/components/unscheduled-content-container";
import { useContentStudio } from "@/features/content-studio/hooks";

export default function ContentStudioPage() {
  const cs = useContentStudio();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // The sheet opens if either a post was clicked in the grid OR a ?details= param is present
  const detailsParam = searchParams.get("details");
  const activeSchedulerId = cs.selectedPostId ?? (detailsParam ? Number(detailsParam) : null);

  const handleSheetClose = useCallback(() => {
    cs.onDetailSheetClose();
    // Clear the ?details= URL param so the sheet doesn't reopen
    if (detailsParam) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("details");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    }
  }, [cs, detailsParam, searchParams, pathname, router]);

  return (
    <div className="space-y-4 overflow-hidden">
      <ContentStudioHeader />

      <div className="bg-[#F6F6F6] dark:bg-card rounded-xl p-4 space-y-5">
        <ContentStudioFilterBar
          activeTab={cs.activeTab}
          onTabChange={cs.onTabChange}
          selectedPlatform={cs.selectedPlatform}
          onPlatformChange={cs.onPlatformChange}
          selectedType={cs.selectedType}
          onTypeChange={cs.onTypeChange}
          sortBy={cs.sortBy}
          onSortChange={cs.onSortChange}
        />

        {cs.isUnscheduledTab ? (
          <UnscheduledContentContainer selectedType={cs.selectedType} />
        ) : (
          <ContentStudioGrid
            posts={cs.scheduledPosts}
            isLoading={cs.isScheduledLoading}
            activeTab={cs.activeTab}
            emptyStateMessage="No content found"
            onPostClick={cs.onPostClick}
            hasMore={cs.hasMoreScheduled}
            isLoadingMore={cs.isScheduledLoadingMore}
            onLoadMore={cs.onLoadMoreScheduled}
          />
        )}
      </div>

      <SchedulerDetailSheet
        schedulerId={activeSchedulerId}
        open={!!activeSchedulerId}
        onOpenChange={(open) => !open && handleSheetClose()}
        onDeleteSuccess={cs.onDeleteSuccess}
        onPostEdit={cs.onEditScheduler}
        initialData={cs.selectedPost ?? undefined}
      />

      <EditPostModal
        post={cs.editTarget}
        open={cs.editTarget !== null}
        onOpenChange={(open) => !open && cs.onEditModalClose()}
        onSaveSuccess={cs.onEditSaveSuccess}
      />
    </div>
  );
}
