"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getAssets } from "../services/brand-asset.service";
import { assetKeys } from "./use-brand-assets";

/**
 * Polls for assets that are still in non-terminal states (Uploaded=0 or Processing=1).
 * Automatically stops when no pending assets remain.
 * Invalidates the main asset list when processing completes.
 */
export function useAssetProcessingPoll(brandId: number, processingAssetIds: number[]) {
  const queryClient = useQueryClient();
  const hasProcessing = processingAssetIds.length > 0;

  return useQuery({
    queryKey: ["asset-processing-poll", brandId, processingAssetIds],
    queryFn: async () => {
      // Fetch full brand asset list (lightweight - just need status checks)
      const result = await getAssets({
        brandId,
        pageNumber: 1,
        pageSize: 100,
      });

      const tracked = result.data.filter((a) => processingAssetIds.includes(a.brandAssetId));
      const stillPending = tracked.filter((a) => a.status === 0 || a.status === 1);

      // Some assets finished - invalidate the list so UI refreshes
      if (stillPending.length < processingAssetIds.length) {
        queryClient.invalidateQueries({ queryKey: assetKeys.all(brandId) });
      }

      return stillPending.map((a) => a.brandAssetId);
    },
    enabled: hasProcessing && brandId > 0,
    refetchInterval: hasProcessing ? 45000 : false,
  });
}
