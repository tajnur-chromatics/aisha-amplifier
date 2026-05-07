"use client";

import { SquareArrowOutUpRight } from "lucide-react";
import Image from "next/image";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import { Button } from "@/components/ui/button";
import { BrandSummaryItem } from "../types";

interface BrandActivityCardProps {
  brand: BrandSummaryItem;
  variant?: "featured" | "compact";
  onReview?: () => void;
}

function getBrandStatus(brand: BrandSummaryItem): {
  label: string;
  color: string;
  dotColor: string;
} {
  if (brand.hasPostGuardrailBlocked || brand.hasPostPublishFailed || brand.hasConnectionIssue) {
    return {
      label: "issue detected",
      color: "text-red-600",
      dotColor: "bg-red-600",
    };
  }
  if (brand.hasPostApprovalPending || brand.hasCommentMarkedCritical || brand.hasEngagementDropDetected) {
    return {
      label: "needs attention",
      color: "text-amber-600",
      dotColor: "bg-amber-600",
    };
  }
  return {
    label: "running smoothly",
    color: "text-green-600",
    dotColor: "bg-green-600",
  };
}

export function BrandActivityCard({ brand, variant = "compact", onReview }: BrandActivityCardProps) {
  const status = getBrandStatus(brand);

  if (variant === "featured") {
    return (
      <div className="rounded-xl p-4 bg-white/55 dark:bg-white/10">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            {brand.logoUrl ? (
              <Image
                src={brand.logoUrl}
                width={48}
                height={48}
                className="h-12 w-12 rounded-xl object-cover"
                alt={brand.name}
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                <span className="text-lg font-medium">{brand.name.charAt(0)}</span>
              </div>
            )}
            <div className="grid gap-0.5">
              <p>{brand.name}</p>
              <div className="flex items-center gap-1">
                <div className={`w-1.5 h-1.5 ${status.dotColor} rounded-full`} />
                <span className={`uppercase text-sm ${status.color}`}>{status.label}</span>
              </div>
            </div>
          </div>
          {brand.postScheduledCount > 0 && (
            <div className="">
              <p className="text-sm uppercase bg-[#00A63E0D] text-green-600 p-2 rounded-lg">posting soon</p>
            </div>
          )}
        </div>

        <div className="bg-[#F9F9F9] dark:bg-white/5 p-3 flex items-center gap-2 rounded-lg mb-4">
          <div className="p-3 bg-white/70 dark:bg-white/10 rounded-md">
            <NewAiIcon className="w-8 h-8 text-primary" />
          </div>
          <div className="">
            <p>
              {brand.postScheduledCount} posts scheduled · {brand.postPublishedCount} published
            </p>
            <p className="text-gray-500">
              {brand.engagementRate > 0
                ? `${brand?.engagementRate?.toFixed(2)}% engagement rate`
                : "Engagement tracking active"}
            </p>
          </div>
        </div>

        <Button className="w-full" onClick={onReview}>
          <SquareArrowOutUpRight /> Review Brand
        </Button>
      </div>
    );
  }

  // Compact variant
  return (
    <div className="rounded-xl p-4 bg-white/55 dark:bg-white/10 mt-4">
      <div className="flex items-center gap-2 mb-4">
        {brand.logoUrl ? (
          <Image
            src={brand.logoUrl}
            width={40}
            height={40}
            className="w-10 h-10 rounded-xl object-cover"
            alt={brand.name}
          />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
            <span className="text-lg font-medium">{brand.name.charAt(0)}</span>
          </div>
        )}
        <div className="grid gap-0.5">
          <p>{brand.name}</p>
          <div className="flex items-center gap-1">
            <div className={`w-1.5 h-1.5 ${status.dotColor} rounded-full`} />
            <span className={`uppercase text-sm ${status.color}`}>{status.label}</span>
          </div>
        </div>
      </div>
      <div className="bg-[#F9F9F9] dark:bg-white/5 rounded-lg p-2 mb-4">
        <p>
          {brand.postScheduledCount} scheduled · {brand.postPublishedCount} published
        </p>
        <p className="text-gray-500">
          {brand.engagementRate > 0 ? `${brand.engagementRate}% engagement` : "Tracking engagement"}
        </p>
      </div>
      <Button
        variant="ghost"
        className="w-full rounded-lg bg-[#EF44441A] dark:bg-white/10 text-[#EF4444] dark:text-white hover:text-[#EF4444]"
        onClick={onReview}
      >
        <SquareArrowOutUpRight /> Review Brand
      </Button>
    </div>
  );
}
