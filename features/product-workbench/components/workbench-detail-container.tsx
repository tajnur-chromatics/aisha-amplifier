"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useProductWorkbench } from "@/features/product-workbench/hooks/use-product-workbench";
import { WorkbenchAssetsTab } from "./workbench-assets-tab";
import { WorkbenchDetailHeader } from "./workbench-detail-header";
import { WorkbenchJobsTab } from "./workbench-jobs-tab";
import { WorkbenchSettingsTab } from "./workbench-settings-tab";

type WorkbenchTab = "assets" | "jobs" | "details";

const VALID_TABS: WorkbenchTab[] = ["assets", "jobs", "details"];

interface WorkbenchDetailContainerProps {
  brandId: number;
  workbenchId: number;
  initialTab: string | null;
}

export function WorkbenchDetailContainer({ brandId, workbenchId, initialTab }: WorkbenchDetailContainerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeTab: WorkbenchTab = VALID_TABS.includes(initialTab as WorkbenchTab)
    ? (initialTab as WorkbenchTab)
    : "assets";

  const { data: workbench, isLoading, isError } = useProductWorkbench(workbenchId);

  const selectTab = useCallback(
    (tab: WorkbenchTab) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", tab);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  if (isLoading) {
    return (
      <div data-testid="workbench-detail-skeleton" className="flex flex-col gap-6 h-full">
        <div className="space-y-3">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="flex gap-1 border-b border-white/15">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-10 w-32" />
          ))}
        </div>
        <div className="mt-6">
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !workbench) {
    return (
      <div data-testid="workbench-detail-error" className="flex flex-col gap-6 h-full">
        <Alert variant="destructive">
          <AlertDescription>Failed to load workbench details. Please try again.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div data-testid="workbench-detail-container" className="flex flex-col gap-3 h-full">
      <WorkbenchDetailHeader workbench={workbench} activeTab={activeTab} onTabChange={selectTab} />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: "easeInOut" }}
          className="flex-1"
        >
          {activeTab === "assets" && <WorkbenchAssetsTab workbenchId={workbenchId} />}
          {activeTab === "jobs" && <WorkbenchJobsTab brandId={brandId} workbenchId={workbenchId} />}
          {activeTab === "details" && <WorkbenchSettingsTab workbench={workbench} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
