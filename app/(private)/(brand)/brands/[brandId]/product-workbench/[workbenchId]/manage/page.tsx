"use client";

import { useParams, useSearchParams } from "next/navigation";
import { WorkbenchDetailContainer } from "@/features/product-workbench/components/workbench-detail-container";

export default function WorkbenchManagePage() {
  const params = useParams<{ brandId: string; workbenchId: string }>();
  const searchParams = useSearchParams();

  const brandId = Number(params.brandId);
  const workbenchId = Number(params.workbenchId);
  const tabParam = searchParams.get("tab");

  return <WorkbenchDetailContainer brandId={brandId} workbenchId={workbenchId} initialTab={tabParam} />;
}
