"use client";

import { Plus } from "lucide-react";
import { useMemo } from "react";
import AlarmIcon from "@/assets/icons/icons-v2/alarm-icon";
import BellAttention from "@/assets/icons/icons-v2/bell-attention";
import PawError from "@/assets/icons/icons-v2/paw-error";
import { Button } from "@/components/ui/button";
import { DashboardBrandsResponse } from "@/features/dashboard/types";
import ActivityCard from "./activity-card";

interface BrandActivityOverviewProps {
  stats?: DashboardBrandsResponse;
  onCreateBrand: () => void;
  onActivityButtonClick: (tabIndex: number) => void;
}

export default function BrandActivityOverview({
  stats,
  onCreateBrand,
  onActivityButtonClick,
}: BrandActivityOverviewProps) {
  const ACTIVITY_CARDS = useMemo(
    () => [
      {
        title: "Needs Attention",
        icon: <BellAttention className="w-4 h-4" />,
        count: (stats?.commentMarkedCriticalCount ?? 0) + (stats?.engagementDropDetectedCount ?? 0),
        description: "Brand risk comments and engagement drops",
        buttonText: "Review",
        buttonAction: () => onActivityButtonClick(2),
      },
      {
        title: "Issues",
        icon: <PawError className="w-4 h-4" />,
        count:
          (stats?.postGuardrailBlockedCount ?? 0) +
          (stats?.postPublishFailedCount ?? 0) +
          (stats?.connectionIssueCount ?? 0),
        description: "Failed publishing posts, restricted words, and connection errors",
        buttonText: "Fix",
        buttonAction: () => onActivityButtonClick(4),
      },
      {
        title: "Approvals Pending",
        icon: <AlarmIcon className="w-4 h-4" />,
        count: stats?.postApprovalPendingCount ?? 0,
        description: "Content drafted and ready for final review",
        buttonText: "Review",
        buttonAction: () => onActivityButtonClick(3),
      },
    ],
    [stats, onActivityButtonClick],
  );

  return (
    <div className="rounded-xl p-5 bg-[#FEE2E2] dark:bg-[#742f2fa4]">
      <div className="flex items-center justify-between">
        <div className="mb-5">
          <h1 className="mt-3 font-medium text-2xl dark:text-white">Brand Activity Overview</h1>
          <p className="text-[#363D53] dark:text-gray-300">Live status, risks, and opportunities across your brands</p>
        </div>
        <Button
          onClick={onCreateBrand}
          className="shrink-0 rounded-xl shadow-sm transition-all duration-200 hover:shadow-md hover:scale-[1.02]"
          data-testid="create-brand-button"
        >
          <Plus className="w-4 h-4" />
          Create Brand
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {ACTIVITY_CARDS.map((card) => (
          <ActivityCard
            key={card.title}
            title={card.title}
            icon={card.icon}
            count={card.count}
            description={card.description}
            buttonText={card.buttonText}
            buttonAction={card.buttonAction}
          />
        ))}
      </div>
    </div>
  );
}
