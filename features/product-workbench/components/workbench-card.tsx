"use client";

import { ArrowRight, CalendarClock, Loader2, Settings2 } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useProductWorkbenchGenerationJobs } from "@/features/product-workbench/hooks/use-product-workbench-generation-job";
import type { ProductWorkbench } from "@/features/product-workbench/types";
import { GenerationJobType, WorkbenchGenerationStatusType } from "@/features/product-workbench/types";
import { getCloudinaryVideoThumbnail } from "@/features/product-workbench/utils/cloudinary-thumb";
import { parseExpiry } from "@/features/product-workbench/utils/parse-expiry";
import { cn } from "@/lib/utils";

interface WorkbenchCardProps {
  workbench: ProductWorkbench;
  brandId: number;
}

export function WorkbenchCard({ workbench, brandId }: WorkbenchCardProps) {
  const {
    data: jobs,
    pagination,
    isLoading,
  } = useProductWorkbenchGenerationJobs({
    ProductWorkbenchId: workbench.productWorkbenchId,
    PageNumber: 1,
    PageSize: 4,
  });

  const totalJobs = pagination?.totalItems ?? jobs?.length ?? 0;

  const tiles = useMemo(() => {
    if (!jobs) return [];
    return jobs
      .filter((job) => job.status === WorkbenchGenerationStatusType.Succeeded && !!job.outputUrl)
      .map((job) => ({
        key: job.productWorkbenchGenerationJobId,
        url: job.outputUrl as string,
        isVideo: job.type === GenerationJobType.Video,
      }));
  }, [jobs]);

  const inProgressCount = useMemo(() => {
    if (!jobs) return 0;
    return jobs.filter(
      (job) =>
        job.status === WorkbenchGenerationStatusType.Running || job.status === WorkbenchGenerationStatusType.Queued,
    ).length;
  }, [jobs]);

  const overflow = totalJobs - tiles.length;
  const expiry = parseExpiry(workbench.expiresAt);

  const hubHref = `/brands/${brandId}/product-workbench/${workbench.productWorkbenchId}`;
  const jobsHref = `/brands/${brandId}/product-workbench/${workbench.productWorkbenchId}/manage?tab=jobs`;
  const detailsHref = `/brands/${brandId}/product-workbench/${workbench.productWorkbenchId}/manage?tab=details`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
      data-testid={`workbench-card-${workbench.productWorkbenchId}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border bg-white dark:bg-white/10 shadow-sm hover:shadow-md hover:border-primary/30 transition-[box-shadow,border-color] duration-200"
    >
      <div className="flex flex-1 flex-col gap-3 p-4">
        {/* Header: name + hover settings gear */}
        <div className="flex items-start justify-between gap-2">
          <Link
            href={detailsHref}
            className="font-semibold text-base leading-tight truncate hover:underline underline-offset-4 flex-1 min-w-0"
            title={workbench.name ?? undefined}
            data-testid={`workbench-name-${workbench.productWorkbenchId}`}
          >
            {workbench.name || "Untitled Workbench"}
          </Link>

          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={detailsHref}
                  className="inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity duration-200 hover:bg-muted hover:text-foreground group-hover:opacity-100"
                  data-testid={`workbench-settings-${workbench.productWorkbenchId}`}
                  aria-label="Workbench details"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                Details
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Description */}
        <p
          className={cn(
            "text-xs leading-relaxed line-clamp-2",
            workbench.description ? "text-muted-foreground" : "text-muted-foreground italic",
          )}
        >
          {workbench.description || "No description provided"}
        </p>

        {/* Generation avatar stack */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Generations</p>

          {isLoading ? (
            <div className="flex items-center">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton
                  key={i}
                  className="h-10 w-10 flex-shrink-0 rounded-lg"
                  style={{ marginLeft: i > 0 ? -8 : 0 }}
                />
              ))}
            </div>
          ) : tiles.length > 0 || inProgressCount > 0 ? (
            <div className="flex items-center gap-2">
              <Link
                href={jobsHref}
                className="flex items-center"
                data-testid={`workbench-gen-stack-${workbench.productWorkbenchId}`}
              >
                {tiles.map((tile, i) => (
                  <div
                    key={tile.key}
                    className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg border-2 border-background bg-muted ring-[1.5px] ring-black/10 dark:ring-white/10"
                    style={{ marginLeft: i > 0 ? -8 : 0, zIndex: 4 - i }}
                  >
                    {tile.isVideo ? (
                      (() => {
                        const thumb = getCloudinaryVideoThumbnail(tile.url);
                        return thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={thumb} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <video
                            src={`${tile.url}#t=0.1`}
                            className="h-full w-full object-cover"
                            muted
                            playsInline
                            preload="metadata"
                          />
                        );
                      })()
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={tile.url} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                ))}

                {overflow > 0 && (
                  <div
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border-2 border-background bg-muted ring-[1.5px] ring-black/10 dark:ring-white/10"
                    style={{ marginLeft: tiles.length > 0 ? -8 : 0, zIndex: 0 }}
                  >
                    <span className="text-xs font-bold text-muted-foreground">+{overflow}</span>
                  </div>
                )}
              </Link>

              {inProgressCount > 0 && (
                <span
                  className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground"
                  data-testid={`workbench-inprogress-${workbench.productWorkbenchId}`}
                >
                  <Loader2 className="h-3 w-3 animate-spin" />
                  {inProgressCount} running
                </span>
              )}
            </div>
          ) : (
            <p className="text-xs italic text-muted-foreground">No generations yet</p>
          )}
        </div>

        {/* Expiry */}
        <div
          className={cn(
            "flex items-center gap-1.5 text-[11px] font-medium tabular-nums",
            expiry?.isSoon ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
          )}
          data-testid={`workbench-expiry-${workbench.productWorkbenchId}`}
        >
          <CalendarClock className="h-3.5 w-3.5" />
          {expiry ? expiry.label : "No expiry"}
        </div>
      </div>

      {/* CTA */}
      <div className="px-4 pb-4 pt-0">
        <Button
          variant="secondary"
          asChild
          className="w-full shadow-none bg-primary/10 text-foreground hover:bg-primary hover:text-white transition-colors duration-300 dark:bg-primary/30 dark:text-white"
          data-testid={`view-workbench-${workbench.productWorkbenchId}`}
        >
          <Link href={hubHref}>
            View Workbench
            <ArrowRight className="h-4 w-4 transition-transform duration-100 group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
    </motion.div>
  );
}
