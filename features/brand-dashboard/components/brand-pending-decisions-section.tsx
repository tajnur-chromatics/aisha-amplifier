"use client";

import { useRouter } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  PendingDecisionCard,
  type PendingDecisionCategory,
} from "@/features/dashboard/components/pending-decision-card";
import type { DashboardBrandsResponse } from "@/features/dashboard/types";

const CATEGORY_REDIRECT: Record<PendingDecisionCategory, (brandId: number) => string> = {
  post_approval: (id) => `/brands/${id}/content-studio?tab=drafts`,
  post_publish_failed: (id) => `/brands/${id}/content-studio?tab=failed`,
  comment_reply_failed: (id) => `/brands/${id}/engagement-center`,
  critical_comment: (id) => `/brands/${id}/engagement-center?status=Awaiting`,
};

interface BrandPendingDecisionsSectionProps {
  brandId: number;
  brandsData?: DashboardBrandsResponse;
}

interface PendingItem {
  category: PendingDecisionCategory;
  count: number;
}

export function BrandPendingDecisionsSection({ brandId, brandsData }: BrandPendingDecisionsSectionProps) {
  const router = useRouter();

  const items: PendingItem[] = [
    {
      category: "post_approval",
      count: brandsData?.postApprovalPendingCount ?? 0,
    },
    {
      category: "post_publish_failed",
      count: brandsData?.postPublishFailedCount ?? 0,
    },
    {
      category: "comment_reply_failed",
      count: 0, // TODO: API field not yet available
    },
    {
      category: "critical_comment",
      count: brandsData?.commentMarkedCriticalCount ?? 0,
    },
  ];

  const totalCount = items.reduce((sum, item) => sum + item.count, 0);

  const handleAction = (category: PendingDecisionCategory) => {
    router.push(CATEGORY_REDIRECT[category](brandId));
  };

  return (
    <div className="p-5 bg-white/35 dark:bg-white/5 rounded-xl h-full flex flex-col">
      <div className="flex items-center justify-between mb-3 shrink-0">
        <h1 className="font-medium text-[20px]">Pending Decisions</h1>
        <p className="text-sm">
          {totalCount} Item{totalCount !== 1 ? "s" : ""}
        </p>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="grid gap-3">
          {items.map((item) => (
            <PendingDecisionCard
              key={item.category}
              category={item.category}
              count={item.count}
              singleBrand
              onAction={() => handleAction(item.category)}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
