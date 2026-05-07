"use client";

import { ExternalLink, Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Brand } from "@/features/brand/types";
import type { BrandSummaryItem } from "@/features/dashboard/types";
import { cn } from "@/lib/utils";
import { getBrandStatus } from "../utils/helpers/brands.helpers";
import QuickStat from "./quick-stat";

interface BrandCardProps {
  brand: Brand;
  brandSummary?: BrandSummaryItem;
  onDelete: (brand: Brand | null) => void;
}

export default function BrandCard({ brand, brandSummary, onDelete }: BrandCardProps) {
  const router = useRouter();
  const status = getBrandStatus(brandSummary);

  const navigateToBrand = useCallback(
    (targetPath?: string) => {
      router.push(targetPath || `/brands/${brand.brandId}/overview`);
    },
    [brand.brandId, router],
  );

  return (
    <div className="relative rounded-2xl overflow-hidden bg-white dark:bg-white/6 border border-gray-100 dark:border-white/10 shadow-sm dark:shadow-none">
      {/* Cover */}
      <div
        className="relative h-36 bg-linear-to-r from-rose-400 via-purple-500 to-indigo-500"
        style={
          brand.bannerMediaUrls
            ? {
                backgroundImage: `url(${brand.bannerMediaUrls})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        {/* Status badge */}
        {brand.isActive && brandSummary && (
          <span
            className={cn(
              "absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-black/50",
              status.text,
            )}
            data-testid={`brand-card-status-badge-${brand.brandId}`}
          >
            <span className={cn("w-1.5 h-1.5 rounded-full", status.dot)} />
            {status.label}
          </span>
        )}

        <div className="absolute bg-white dark:bg-black -bottom-5 left-4 w-16 h-16 p-2 rounded-xl shadow-lg flex items-center justify-center overflow-hidden">
          {brand.logoUrl ? (
            <Image
              src={brand.logoUrl}
              width={56}
              height={56}
              className="object-contain w-full h-full"
              alt={brand.name}
            />
          ) : (
            <span className="text-lg font-medium text-black dark:text-white">{brand.name.charAt(0)}</span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="pt-8 px-4 pb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{brand.name}</h3>

          {/* Actions Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={(e) => e.stopPropagation()}
                className="h-8 w-8 shrink-0 rounded-full border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-white/10 text-muted-foreground shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:shadow-md hover:bg-primary hover:text-white hover:border-primary"
                data-testid={`brand-card-menu-${brand.brandId}`}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48 p-1.5 rounded-xl shadow-lg border-gray-200/80 dark:border-gray-700/80"
              onClick={(e) => e.stopPropagation()}
            >
              <DropdownMenuItem
                onClick={() => navigateToBrand(`/brands/${brand.brandId}/settings`)}
                className="rounded-lg px-3 py-2 cursor-pointer transition-colors"
              >
                <Pencil className="mr-2.5 h-4 w-4 text-amber-500" />
                Edit Brand
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigateToBrand()}
                className="rounded-lg px-3 py-2 cursor-pointer transition-colors"
              >
                <Eye className="mr-2.5 h-4 w-4 text-blue-500" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-1.5" />
              <DropdownMenuItem
                onClick={() => onDelete(brand)}
                className="rounded-lg px-3 py-2 cursor-pointer transition-colors text-destructive focus:text-destructive focus:bg-destructive/10"
              >
                <Trash2 className="mr-2.5 h-4 w-4" />
                Delete Brand
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mt-2 py-3">
          <QuickStat label="Posts/day" value={brand.maxDailyPosts ?? "—"} />
          <QuickStat label="Voice" value={brand.brandVoice ?? "—"} />
          <QuickStat label="Creativity" value={brand.creativityRange != null ? `${brand.creativityRange}%` : "—"} />
          <QuickStat label="Scheduled" value={brandSummary?.postScheduledCount ?? 0} />
          <QuickStat label="Published" value={brandSummary?.postPublishedCount ?? 0} />
          <QuickStat
            label="Engagement"
            value={
              brandSummary && brandSummary.engagementRate > 0 ? `${brandSummary.engagementRate?.toFixed(2)}%` : "—"
            }
          />
        </div>

        <Button
          variant={"secondary"}
          className="mt-3 w-full py-2.5 rounded-xl text-sm font-medium transition-colors"
          onClick={() => navigateToBrand()}
        >
          <ExternalLink className="w-4 h-4" />
          Open Brand
        </Button>
      </div>
    </div>
  );
}
