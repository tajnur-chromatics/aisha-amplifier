"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createProductWorkbenchAsset,
  deleteProductWorkbenchAsset,
  getProductWorkbenchAsset,
  getProductWorkbenchAssets,
  updateProductWorkbenchAsset,
} from "../services/product-workbench-asset.service";
import type {
  CreateProductWorkbenchAssetDto,
  ProductWorkbenchAssetParams,
  UpdateProductWorkbenchAssetDto,
} from "../types";

export const useProductWorkbenchAssets = (params: ProductWorkbenchAssetParams) => {
  const query = useQuery({
    queryKey: ["product-workbench-assets", params],
    queryFn: () => getProductWorkbenchAssets(params),
    enabled: !!params.ProductWorkbenchId,
    placeholderData: (previousData) => previousData,
  });

  return {
    data: query.data?.data,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useProductWorkbenchAsset = (id: number | undefined) => {
  const query = useQuery({
    queryKey: ["product-workbench-asset", id],
    queryFn: () => getProductWorkbenchAsset(id!),
    enabled: !!id,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useCreateProductWorkbenchAsset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProductWorkbenchAssetDto) => createProductWorkbenchAsset(data),
    onSuccess: () => {
      toast.success("Asset created");
      queryClient.invalidateQueries({
        queryKey: ["product-workbench-assets"],
      });
    },
    onError: () => {
      toast.error("Failed to create asset");
    },
  });
};

export const useUpdateProductWorkbenchAsset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProductWorkbenchAssetDto) => updateProductWorkbenchAsset(data),
    onSuccess: (_data, variables) => {
      toast.success("Asset updated");
      queryClient.invalidateQueries({
        queryKey: ["product-workbench-asset", variables.productWorkbenchAssetId],
      });
      queryClient.invalidateQueries({
        queryKey: ["product-workbench-assets"],
      });
    },
    onError: () => {
      toast.error("Failed to update asset");
    },
  });
};

export const useDeleteProductWorkbenchAsset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteProductWorkbenchAsset(id),
    onSuccess: () => {
      toast.success("Asset deleted");
      queryClient.invalidateQueries({
        queryKey: ["product-workbench-assets"],
      });
    },
    onError: () => {
      toast.error("Failed to delete asset");
    },
  });
};
