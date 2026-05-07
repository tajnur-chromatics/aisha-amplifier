"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";

import {
  bulkCreateAssets,
  bulkDeleteAssets,
  createAsset,
  deleteAsset,
  getAssets,
  updateAsset,
  updateAssetTags,
} from "../services/brand-asset.service";
import type {
  AssetFilters,
  BulkCreateAssetsRequest,
  CreateAssetRequest,
  PaginationMeta,
  UpdateAssetRequest,
  UpdateAssetTagsRequest,
} from "../types";

export const assetKeys = {
  all: (brandId: number) => ["brand-assets", { brandId }] as const,
  list: (filters: AssetFilters) => ["brand-assets", { brandId: filters.brandId }, "list", filters] as const,
  detail: (id: number) => ["brand-asset", id] as const,
};

export function useBrandAssets(filters: AssetFilters, enabled = true) {
  const query = useQuery({
    queryKey: assetKeys.list(filters),
    queryFn: () => getAssets(filters),
    enabled: enabled && filters.brandId > 0,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always" as const,
  });

  return {
    assets: query.data?.data ?? [],
    pagination: query.data?.pagination as PaginationMeta | undefined,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function useBulkCreateAssets(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: BulkCreateAssetsRequest) => bulkCreateAssets(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: assetKeys.all(brandId) });
      toast.success(res.message || "Assets uploaded");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to upload assets");
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}

export function useCreateAsset(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: CreateAssetRequest) => createAsset(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: assetKeys.all(brandId) });
      toast.success(res.message || "Asset uploaded");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to upload asset");
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}

export function useUpdateAsset(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: UpdateAssetRequest) => updateAsset(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: assetKeys.all(brandId) });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to update asset");
    },
  });

  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
  };
}

export function useDeleteAsset(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id: number) => deleteAsset(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: assetKeys.all(brandId) });
      toast.success("Asset deleted");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to delete asset");
    },
  });

  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
  };
}

export function useBulkDeleteAssets(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (ids: number[]) => bulkDeleteAssets(ids),
    onSuccess: (res) => {
      // Backend signals partial/logical failure on 200 OK via isSuccess flag.
      // Strict === false so omitted-flag responses still treat as success.
      queryClient.invalidateQueries({ queryKey: assetKeys.all(brandId) });
      if (res.isSuccess === false) {
        toast.error(res.message || "Some assets could not be deleted");
        return;
      }
      toast.success(res.message || "Assets deleted");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to delete assets");
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}

export function useUpdateAssetTags(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: UpdateAssetTagsRequest) => updateAssetTags(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: assetKeys.all(brandId) });
      toast.success("Tags updated");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to update tags");
    },
  });

  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
  };
}
