"use client";

import { useParams } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAiPlanningData } from "../hooks/use-ai-planning-data";
import { BehaviorSection } from "./behavior-section";
import { ContentQueue } from "./content-queue";
import { PendingDecisionsSection } from "./pending-decisions-section";
import { PerformanceStrip } from "./performance-strip";
import { PlanSection } from "./plan-section";

function PerformanceSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-border bg-card p-5 space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-7 w-16" />
          <Skeleton className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

function PlanSkeleton() {
  return (
    <div className="rounded-3xl border border-border bg-card p-8 space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-10 w-56 rounded-xl" />
      </div>
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-px w-full" />
      <div className="rounded-2xl border border-border p-5 space-y-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}

function PendingDecisionsSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-7 w-48" />
      <div className="space-y-2.5">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between p-5 rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-3.5">
              <Skeleton className="size-10 rounded-xl" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-56" />
              </div>
            </div>
            <Skeleton className="h-8 w-24 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AIPlanningPage() {
  const params = useParams();
  const rawBrandId = Number(params.brandId);
  const brandId = Number.isNaN(rawBrandId) ? null : rawBrandId;

  const { performance, brand, pendingDecisions, loading } = useAiPlanningData(brandId);

  if (brandId === null) return null;

  return (
    <div className="flex-1 flex min-h-0" data-testid="ai-planning-page">
      <div className="flex-1 overflow-auto p-4 md:p-8 space-y-10">
        {loading.performance ? <PerformanceSkeleton /> : <PerformanceStrip cards={performance.cards} />}

        {loading.plan ? <PlanSkeleton /> : <PlanSection brandId={brandId} />}

        <Separator className="bg-border" />

        {brand && <BehaviorSection brand={brand} brandId={brandId} />}

        <Separator className="bg-border" />

        <ContentQueue />

        {loading.pendingDecisions ? (
          <PendingDecisionsSkeleton />
        ) : (
          <PendingDecisionsSection decisions={pendingDecisions} />
        )}
      </div>
    </div>
  );
}
