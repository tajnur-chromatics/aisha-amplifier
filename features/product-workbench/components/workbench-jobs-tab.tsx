"use client";

import { ChevronLeft, ChevronRight, ImageIcon, Sparkles, Video } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProductWorkbenchGenerationJobs } from "@/features/product-workbench/hooks/use-product-workbench-generation-job";
import { GenerationJobType, WorkbenchGenerationStatusType } from "@/features/product-workbench/types";
import { cn } from "@/lib/utils";
import { GenerationJobCard } from "./generation-job-card";

const PAGE_SIZE = 12;

const WIDE_GRID = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-3";
const NARROW_GRID = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3";

// Tabs that map to a single server-side Status value
type StatusTab = "all" | "drafts" | "active" | "completed" | "failed";

const STATUS_TABS: { key: StatusTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "drafts", label: "Drafts" },
  { key: "active", label: "In Progress" },
  { key: "completed", label: "Completed" },
  { key: "failed", label: "Failed" },
];

// Tabs where the backend can filter by a single Status value
const SERVER_STATUS_MAP: Partial<Record<StatusTab, WorkbenchGenerationStatusType>> = {
  drafts: WorkbenchGenerationStatusType.Draft,
  completed: WorkbenchGenerationStatusType.Succeeded,
};

// Tabs that need client-side status filtering (multiple statuses)
const CLIENT_STATUS_MAP: Partial<Record<StatusTab, WorkbenchGenerationStatusType[]>> = {
  active: [WorkbenchGenerationStatusType.Queued, WorkbenchGenerationStatusType.Running],
  failed: [
    WorkbenchGenerationStatusType.Failed,
    WorkbenchGenerationStatusType.Cancelled,
    WorkbenchGenerationStatusType.Expired,
  ],
};

type TypeFilter = "all" | "image" | "video";

export function WorkbenchJobsTab({ brandId, workbenchId }: { brandId: number; workbenchId: number }) {
  const router = useRouter();
  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [page, setPage] = useState(1);

  const serverStatus = SERVER_STATUS_MAP[statusTab];
  const clientStatuses = CLIENT_STATUS_MAP[statusTab];
  const serverType =
    typeFilter === "image" ? GenerationJobType.Image : typeFilter === "video" ? GenerationJobType.Video : undefined;

  const {
    data: rawJobs,
    pagination,
    isLoading,
    isFetching,
  } = useProductWorkbenchGenerationJobs({
    ProductWorkbenchId: workbenchId,
    Status: serverStatus,
    Type: serverType,
    PageNumber: page,
    PageSize: PAGE_SIZE,
  });

  // Track the filter key that was last fetched so we can show loading when it changes
  const filterKey = `${statusTab}-${typeFilter}-${page}`;
  const fetchedKeyRef = useRef(filterKey);
  useEffect(() => {
    if (!isFetching) fetchedKeyRef.current = filterKey;
  }, [isFetching, filterKey]);
  const isTransitioning = filterKey !== fetchedKeyRef.current && isFetching;

  // Apply client-side status filter for compound groups (active, failed)
  const jobs = clientStatuses ? rawJobs?.filter((j) => clientStatuses.includes(j.status)) : rawJobs;

  const totalPages = pagination?.totalPages ?? 1;
  const totalItems = pagination?.totalItems ?? 0;

  const gridClass = statusTab === "completed" || statusTab === "all" ? WIDE_GRID : NARROW_GRID;

  const handleTabChange = (tab: StatusTab) => {
    setStatusTab(tab);
    setPage(1);
  };

  const handleTypeChange = (type: TypeFilter) => {
    setTypeFilter(type);
    setPage(1);
  };

  const showSkeletons = isLoading || isTransitioning;

  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="jobs-loading">
        <div className="flex gap-2">
          {STATUS_TABS.map((t) => (
            <Skeleton key={t.key} className="h-8 w-20 rounded-full" />
          ))}
        </div>
        <div className={WIDE_GRID}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="aspect-[4/3] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="workbench-jobs-tab">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {/* Status tabs */}
        <div className="flex items-center gap-1.5 flex-wrap" role="tablist">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={statusTab === tab.key}
              onClick={() => handleTabChange(tab.key)}
              data-testid={`status-tab-${tab.key}`}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer",
                statusTab === tab.key
                  ? "bg-primary text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Type filter */}
          <div className="flex items-center gap-1 bg-muted rounded-full p-0.5">
            <button
              type="button"
              onClick={() => handleTypeChange("all")}
              data-testid="type-filter-all"
              className={cn(
                "px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer",
                typeFilter === "all"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange("image")}
              data-testid="type-filter-image"
              className={cn(
                "flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer",
                typeFilter === "image"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <ImageIcon className="h-3 w-3" />
              Image
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange("video")}
              data-testid="type-filter-video"
              className={cn(
                "flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer",
                typeFilter === "video"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Video className="h-3 w-3" />
              Video
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {showSkeletons ? (
        <div className={WIDE_GRID} data-testid="jobs-transitioning">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="aspect-[4/3] rounded-xl" />
          ))}
        </div>
      ) : !jobs || jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="rounded-full bg-muted p-6 mb-4">
            <Sparkles className="h-12 w-12 text-muted-foreground" />
          </div>
          {statusTab === "all" && typeFilter === "all" ? (
            <>
              <h3 className="text-lg font-semibold mb-2">No generation jobs yet</h3>
              <p className="text-sm text-muted-foreground max-w-md mb-6">
                Create your first AI generation job to produce product content
              </p>
              <Button
                onClick={() => router.push(`/brands/${brandId}/product-workbench/${workbenchId}/jobs/new`)}
                data-testid="create-job-cta"
              >
                <Sparkles className="h-4 w-4" />
                Create Job
              </Button>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                Try a different filter or{" "}
                <button
                  type="button"
                  onClick={() => {
                    handleTabChange("all");
                    handleTypeChange("all");
                  }}
                  className="underline underline-offset-2 cursor-pointer"
                >
                  clear all filters
                </button>
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${statusTab}-${typeFilter}-${page}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div className={gridClass}>
                <AnimatePresence mode="popLayout">
                  {jobs.map((job) => (
                    <GenerationJobCard
                      key={job.productWorkbenchGenerationJobId}
                      job={job}
                      brandId={brandId}
                      workbenchId={workbenchId}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-muted-foreground tabular-nums">
                {totalItems} job{totalItems !== 1 ? "s" : ""}
                {isFetching && <span className="ml-1 opacity-60">· updating...</span>}
              </p>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || isFetching}
                  data-testid="pagination-prev"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs font-medium px-2 tabular-nums">
                  {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages || isFetching}
                  data-testid="pagination-next"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
