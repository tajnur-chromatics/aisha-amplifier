"use client";

import { ArrowUpDown, ChevronRight, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useBrands } from "@/features/brand/hooks/use-brands";
import { InfoPopover } from "@/features/brand-analytics/components/ui/info-popover";
import type { BrandSummary, TrendDirection } from "@/features/brand-analytics/types/brand-analytics.types";
import { cn } from "@/lib/utils";

type SortField =
  | "brandName"
  | "healthScore"
  | "followerCount"
  | "engagementRate"
  | "contentGenerated"
  | "contentPublished";
type SortOrder = "asc" | "desc";

const SORT_FIELD_LABELS: Record<SortField, string> = {
  brandName: "Brand",
  healthScore: "Health",
  followerCount: "Followers",
  engagementRate: "Engagement",
  contentGenerated: "Created",
  contentPublished: "Published",
};

const HEALTH_CONFIG: Record<string, { label: string; class: string }> = {
  excellent: {
    label: "Excellent",
    class: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  good: { label: "Good", class: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
  fair: { label: "Fair", class: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" },
  needsWork: { label: "Needs Work", class: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" },
};

function getHealthConfig(score: number) {
  if (score >= 80) return HEALTH_CONFIG.excellent;
  if (score >= 60) return HEALTH_CONFIG.good;
  if (score >= 40) return HEALTH_CONFIG.fair;
  return HEALTH_CONFIG.needsWork;
}

function TrendIndicator({ direction }: { direction: TrendDirection }) {
  if (direction === "up")
    return (
      <span className="flex items-center gap-1 text-emerald-500 text-xs font-medium">
        <TrendingUp className="h-3.5 w-3.5" />
      </span>
    );
  if (direction === "down")
    return (
      <span className="flex items-center gap-1 text-red-500 text-xs font-medium">
        <TrendingDown className="h-3.5 w-3.5" />
      </span>
    );
  return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
}

const COLUMN_DESCRIPTIONS: Partial<Record<SortField | "trend", string>> = {
  healthScore:
    "Overall brand health (0-100) based on growth, engagement, consistency, responsiveness, and content quality",
  engagementRate: "Average (likes + comments) divided by (followers x posts) across all connected platforms",
  trend: "Engagement direction compared to the previous period - rising, declining, or stable",
};

function SortableHeader({
  field,
  sortField,
  onSort,
  children,
  className: headerClassName,
}: {
  field: SortField;
  sortField: SortField;
  onSort: (field: SortField) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <TableHead className={headerClassName}>
      <button
        onClick={() => onSort(field)}
        className={cn(
          "flex items-center gap-1 cursor-pointer transition-colors text-xs font-medium",
          sortField === field ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        )}
      >
        {children}
        <ArrowUpDown className={cn("h-3 w-3", sortField === field && "text-primary")} />
      </button>
    </TableHead>
  );
}

interface AllBrandsTableSectionProps {
  brands: BrandSummary[];
  onViewBrand: (brandId: number) => void;
}

export function AllBrandsTableSection({ brands, onViewBrand }: AllBrandsTableSectionProps) {
  const [sortField, setSortField] = useState<SortField>("healthScore");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const { data: brandsData } = useBrands({ PageSize: 100 });

  const logoMap = useMemo(() => {
    const map = new Map<number, string>();
    if (brandsData) {
      for (const b of brandsData) {
        if (b.logoUrl) map.set(b.brandId, b.logoUrl);
      }
    }
    return map;
  }, [brandsData]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const sortedBrands = useMemo(() => {
    return [...brands].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      const multiplier = sortOrder === "asc" ? 1 : -1;

      if (typeof aVal === "string" && typeof bVal === "string") {
        return aVal.localeCompare(bVal) * multiplier;
      }
      if (typeof aVal === "number" && typeof bVal === "number") {
        return (aVal - bVal) * multiplier;
      }
      return 0;
    });
  }, [brands, sortField, sortOrder]);

  if (brands.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <p className="text-muted-foreground text-sm">No brands found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <Card className="border-border/50" data-testid="all-brands-table">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Brand Performance</CardTitle>
            <span className="text-xs text-muted-foreground">
              {brands.length} brands · sorted by {SORT_FIELD_LABELS[sortField]} (
              {sortField === "brandName"
                ? sortOrder === "asc"
                  ? "A-Z"
                  : "Z-A"
                : sortOrder === "desc"
                  ? "high to low"
                  : "low to high"}
              )
            </span>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border/50">
                <SortableHeader sortField={sortField} onSort={handleSort} field="brandName" className="pl-6">
                  Brand
                </SortableHeader>
                <SortableHeader sortField={sortField} onSort={handleSort} field="healthScore">
                  Health
                  <InfoPopover
                    description={COLUMN_DESCRIPTIONS.healthScore!}
                    side="bottom"
                    align="start"
                    iconClassName="h-3 w-3"
                  />
                </SortableHeader>
                <SortableHeader sortField={sortField} onSort={handleSort} field="followerCount">
                  Followers
                </SortableHeader>
                <SortableHeader sortField={sortField} onSort={handleSort} field="engagementRate">
                  Engagement
                  <InfoPopover
                    description={COLUMN_DESCRIPTIONS.engagementRate!}
                    side="bottom"
                    align="start"
                    iconClassName="h-3 w-3"
                  />
                </SortableHeader>
                <SortableHeader sortField={sortField} onSort={handleSort} field="contentGenerated">
                  Created
                </SortableHeader>
                <SortableHeader sortField={sortField} onSort={handleSort} field="contentPublished">
                  Published
                </SortableHeader>
                <TableHead className="text-xs font-medium text-muted-foreground">
                  <span className="flex items-center">
                    Trend
                    <InfoPopover
                      description={COLUMN_DESCRIPTIONS.trend!}
                      side="bottom"
                      align="start"
                      iconClassName="h-3 w-3 ml-1"
                    />
                  </span>
                </TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedBrands.map((brand) => {
                const health = getHealthConfig(brand.healthScore);
                return (
                  <TableRow
                    key={brand.brandId}
                    tabIndex={0}
                    role="button"
                    className="cursor-pointer group border-border/30 hover:bg-muted/50 dark:hover:bg-white/2 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    onClick={() => onViewBrand(brand.brandId)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onViewBrand(brand.brandId);
                      }
                    }}
                    data-testid={`brand-row-${brand.brandId}`}
                  >
                    <TableCell className="pl-6 font-medium">
                      <div className="flex items-center gap-2.5">
                        {logoMap.get(brand.brandId) ? (
                          <Image
                            src={logoMap.get(brand.brandId)!}
                            alt={brand.brandName}
                            width={28}
                            height={28}
                            className="w-7 h-7 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                            {brand.brandName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="truncate max-w-[120px]">{brand.brandName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("text-xs font-medium border", health.class)}>
                        {brand.healthScore} - {health.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="tabular-nums">{brand.followerCount.toLocaleString()}</TableCell>
                    <TableCell className="tabular-nums">{brand.engagementRate.toFixed(1)}%</TableCell>
                    <TableCell className="tabular-nums">{brand.contentGenerated}</TableCell>
                    <TableCell className="tabular-nums">{brand.contentPublished}</TableCell>
                    <TableCell>
                      <TrendIndicator direction={brand.trendDirection} />
                    </TableCell>
                    <TableCell className="pr-6">
                      <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </motion.div>
  );
}
