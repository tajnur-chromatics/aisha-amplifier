"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { BrandSummaryItem, DashboardBrandsResponse } from "../types";
import { PendingDecisionBrandsModal } from "./pending-decision-brands-modal";
import { PendingDecisionCard, type PendingDecisionCategory } from "./pending-decision-card";

interface PendingDecisionsSectionProps {
  brandsData?: DashboardBrandsResponse;
}

interface PendingItem {
  category: PendingDecisionCategory;
  count: number;
}

const CATEGORY_FILTER: Record<PendingDecisionCategory, (brand: BrandSummaryItem) => boolean> = {
  post_approval: (b) => b.hasPostApprovalPending,
  post_publish_failed: (b) => b.hasPostPublishFailed,
  comment_reply_failed: () => false, // TODO: API field not yet available
  critical_comment: (b) => b.hasCommentMarkedCritical,
};

export function PendingDecisionsSection({ brandsData }: PendingDecisionsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<PendingDecisionCategory | null>(null);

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

  const filteredBrands = selectedCategory
    ? (brandsData?.brandSummaries ?? []).filter(CATEGORY_FILTER[selectedCategory])
    : [];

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
              onAction={() => setSelectedCategory(item.category)}
            />
          ))}
        </div>
      </ScrollArea>

      <Button
        variant="ghost"
        className="bg-white dark:bg-white/10 text-[#EF4444] rounded-xl py-6 mt-3 shrink-0"
        asChild
      >
        <Link href="/brands">
          Open Control Center <ArrowUpRight />
        </Link>
      </Button>

      <PendingDecisionBrandsModal
        open={selectedCategory !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedCategory(null);
        }}
        category={selectedCategory}
        brands={filteredBrands}
      />
    </div>
  );
}
