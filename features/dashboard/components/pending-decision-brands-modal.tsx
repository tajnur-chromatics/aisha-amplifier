"use client";

import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { BrandSummaryItem } from "../types";
import type { PendingDecisionCategory } from "./pending-decision-card";

const CATEGORY_TITLES: Record<PendingDecisionCategory, string> = {
  post_approval: "Post Publish Approval needed",
  post_publish_failed: "Post Publish failed",
  comment_reply_failed: "Comment Reply Failed",
  critical_comment: "Critical Comment for Review",
};

const CATEGORY_REDIRECT: Record<PendingDecisionCategory, (brandId: number) => string> = {
  post_approval: (id) => `/brands/${id}/content-studio?tab=drafts`,
  post_publish_failed: (id) => `/brands/${id}/content-studio?tab=failed`,
  comment_reply_failed: (id) => `/brands/${id}/engagement-center`,
  critical_comment: (id) => `/brands/${id}/engagement-center?status=Awaiting`,
};

interface PendingDecisionBrandsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: PendingDecisionCategory | null;
  brands: BrandSummaryItem[];
}

export function PendingDecisionBrandsModal({ open, onOpenChange, category, brands }: PendingDecisionBrandsModalProps) {
  const router = useRouter();

  if (!category) return null;

  const title = CATEGORY_TITLES[category];

  const handleBrandClick = (brand: BrandSummaryItem) => {
    const path = CATEGORY_REDIRECT[category](brand.brandId);
    onOpenChange(false);
    router.push(path);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {title} — {brands.length} {brands.length === 1 ? "brand" : "brands"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-1 max-h-[60vh] overflow-y-auto">
          {brands.map((brand) => (
            <button
              key={brand.brandId}
              onClick={() => handleBrandClick(brand)}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer w-full text-left"
            >
              {brand.logoUrl ? (
                <Image
                  src={brand.logoUrl}
                  alt={brand.name}
                  width={36}
                  height={36}
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-white/10 flex items-center justify-center text-sm font-medium">
                  {brand.name.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="flex-1 text-sm font-medium truncate">{brand.name}</span>
              <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
