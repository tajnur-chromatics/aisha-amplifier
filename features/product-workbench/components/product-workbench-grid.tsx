"use client";

import { AnimatePresence } from "motion/react";
import type { ProductWorkbench } from "@/features/product-workbench/types";
import { WorkbenchCard } from "./workbench-card";

interface ProductWorkbenchGridProps {
  workbenches: ProductWorkbench[];
  brandId: number;
}

export function ProductWorkbenchGrid({ workbenches, brandId }: ProductWorkbenchGridProps) {
  return (
    <div
      data-testid="product-workbench-grid"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {workbenches.map((workbench) => (
          <WorkbenchCard key={workbench.productWorkbenchId} workbench={workbench} brandId={brandId} />
        ))}
      </AnimatePresence>
    </div>
  );
}
