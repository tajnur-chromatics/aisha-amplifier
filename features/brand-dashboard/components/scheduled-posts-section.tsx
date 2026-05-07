"use client";

import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getAishaSchedulers } from "@/features/aisha-scheduler/services/aisha-scheduler.service";
import { AishaSchedulerStatus } from "@/features/aisha-scheduler/types";
import type { Brand } from "@/features/brand/types";
import { useMediaQuery } from "@/hooks/use-media-query";
import { DateRangeFilter, getDefaultDateRange } from "./date-range-filter";
import { ScheduledPostCard } from "./scheduled-post-card";

interface ScheduledPostsSectionProps {
  brandId: number | undefined;
  brand: Brand | undefined;
}

export function ScheduledPostsSection({ brandId, brand }: ScheduledPostsSectionProps) {
  const [dateRange, setDateRange] = useState(getDefaultDateRange);
  const isLgScreen = useMediaQuery("(min-width: 1550px)");
  const scheduledPostsCount = isLgScreen ? 3 : 2;

  const { data: schedulerData, isLoading } = useQuery({
    queryKey: [
      "aisha-schedulers",
      "overview",
      brandId,
      scheduledPostsCount,
      dateRange.from.toISOString(),
      dateRange.to.toISOString(),
    ],
    queryFn: () =>
      getAishaSchedulers(
        {
          BrandId: brandId!,
          Status: AishaSchedulerStatus.Scheduled,
          OrderBy: "whenToPublish",
          FromDate: dateRange.from.toISOString(),
          ToDate: dateRange.to.toISOString(),
        },
        { currentPage: 1, itemsPerPage: scheduledPostsCount },
      ),
    enabled: !!brandId,
    staleTime: 5 * 60 * 1000,
  });

  const scheduledPosts = schedulerData?.data ?? [];

  return (
    <div className="col-span-1 xl:col-span-3 bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 rounded-xl p-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-medium dark:text-white">Scheduled Posts</h1>
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-3">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center h-67">
            <Loader2 className="size-6 animate-spin text-muted-foreground" data-testid="scheduled-posts-loader" />
          </div>
        ) : scheduledPosts.length > 0 ? (
          scheduledPosts.map((post) => <ScheduledPostCard key={post.bentoSchedulerId} post={post} brand={brand} />)
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center h-67 px-4 text-center">
            <p className="text-gray-700 dark:text-gray-300 font-medium">No scheduled posts yet</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1.5 max-w-md">
              Your posts may still be in draft or awaiting approval. Check your account settings to ensure your social
              accounts are connected and publishing is enabled.
            </p>
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link href={`/brands/${brand?.brandId}/content-studio?tab=drafts`}>View Drafts</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
