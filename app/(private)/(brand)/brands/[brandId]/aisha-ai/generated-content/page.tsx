"use client";

import { useState, useMemo } from "react";
import { ChatLayoutWrapper } from "@/features/content-assistant/components/chat-layout-wrapper";
import { useAishaSchedulers } from "@/features/aisha-scheduler/hooks";
import type {
  AishaScheduler,
  AishaSchedulerParams,
} from "@/features/aisha-scheduler/types";
import {
  AishaSchedulerStatus,
  TriggeredFrom,
} from "@/features/aisha-scheduler/types";
import { ContentStudioCard } from "@/features/content-studio/components/content-studio-card";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, FileX } from "lucide-react";
import { cn } from "@/lib/utils";

type GeneratedContentTab =
  | "all"
  | "drafts"
  | "scheduled"
  | "published"
  | "failed";
type SortOption = "newest" | "oldest";

const TABS: { id: GeneratedContentTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "drafts", label: "Drafts" },
  { id: "scheduled", label: "Scheduled" },
  { id: "published", label: "Published" },
  { id: "failed", label: "Failed" },
];

const TAB_TO_STATUS: Partial<
  Record<GeneratedContentTab, AishaSchedulerStatus>
> = {
  drafts: AishaSchedulerStatus.Draft,
  scheduled: AishaSchedulerStatus.Scheduled,
  published: AishaSchedulerStatus.Published,
  failed: AishaSchedulerStatus.Failed,
};

export default function GeneratedContentPage() {
  const [activeTab, setActiveTab] = useState<GeneratedContentTab>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [selectedPost, setSelectedPost] = useState<AishaScheduler | null>(null);
  const [editPost, setEditPost] = useState<AishaScheduler | null>(null);

  const apiParams = useMemo((): AishaSchedulerParams => {
    const status = TAB_TO_STATUS[activeTab];
    return {
      ...(status !== undefined && { Status: status }),
      TriggeredFrom: TriggeredFrom.User,
      OrderBy: sortBy === "newest" ? "whenToPublishDesc" : "whenToPublish",
    };
  }, [activeTab, sortBy]);

  const { data: posts = [], isLoading } = useAishaSchedulers(apiParams);

  return (
    <ChatLayoutWrapper>
      <div className="flex-1 overflow-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground">
            Generated Content
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage all your content across platforms
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center justify-between mb-6">
          {/* Tabs */}
          <div className="flex items-center bg-white dark:bg-muted rounded-xl h-11 p-1 w-fit">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "shrink-0 px-3.5 py-2.5 h-full text-sm rounded-xl transition-all whitespace-nowrap cursor-pointer flex items-center gap-2",
                  activeTab === tab.id
                    ? "bg-primary/10 dark:bg-accent text-primary font-semibold"
                    : "text-[#4e566d] dark:text-muted-foreground hover:text-foreground font-medium",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Sort By */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer outline-none bg-white dark:bg-gray-700/50 p-2 rounded-md">
              Sort by: {sortBy === "newest" ? "Newest First" : "Oldest First"}
              <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => setSortBy("newest")}
                className={cn(sortBy === "newest" && "font-semibold")}
              >
                Newest First
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setSortBy("oldest")}
                className={cn(sortBy === "oldest" && "font-semibold")}
              >
                Oldest First
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Content Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl overflow-hidden bg-white dark:bg-accent"
              >
                <Skeleton className="h-[230px] w-full rounded-none" />
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="rounded-full bg-muted p-6 mb-4">
              <FileX className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-primary mb-2">
              No content found
            </h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Try adjusting your filters or create new content to get started.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {posts.map((post) => (
              <ContentStudioCard
                key={post.bentoSchedulerId}
                post={post}
                onClick={() => setSelectedPost(post)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Detail Sheet */}
      <SchedulerDetailSheet
        schedulerId={selectedPost?.bentoSchedulerId ?? null}
        open={!!selectedPost}
        onOpenChange={(open) => !open && setSelectedPost(null)}
        initialData={selectedPost ?? undefined}
        onPostEdit={(post) => setEditPost(post)}
      />

      {/* Edit Post Modal */}
      <EditPostModal
        post={editPost}
        open={!!editPost}
        onOpenChange={(open) => !open && setEditPost(null)}
      />
    </ChatLayoutWrapper>
  );
}
