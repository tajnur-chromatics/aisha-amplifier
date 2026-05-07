"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/error";

import {
  createCollection,
  deleteCollection,
  getCollections,
  updateCollection,
} from "../services/asset-collection.service";
import type { CollectionFilters, CreateCollectionRequest, UpdateCollectionRequest } from "../types";

export const collectionKeys = {
  all: (brandId: number) => ["asset-collections", brandId] as const,
  detail: (id: number) => ["asset-collection", id] as const,
};

export function useAssetCollections(brandId: number, enabled = true) {
  const filters: CollectionFilters = { brandId, pageSize: 100 };

  const query = useQuery({
    queryKey: collectionKeys.all(brandId),
    queryFn: () => getCollections(filters),
    enabled: enabled && brandId > 0,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always" as const,
  });

  return {
    data: query.data?.data ?? [],
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function useCreateCollection() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: CreateCollectionRequest) => createCollection(data),
    onSuccess: (res, variables) => {
      queryClient.invalidateQueries({
        queryKey: collectionKeys.all(variables.brandId),
      });
      toast.success(res.message || "Collection created");
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
}

export function useUpdateCollection(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: UpdateCollectionRequest) => updateCollection(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: collectionKeys.all(brandId),
      });
      toast.success("Collection updated");
    },
  });

  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
    error: mutation.error,
  };
}

export function useDeleteCollection(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id: number) => deleteCollection(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: collectionKeys.all(brandId),
      });
      toast.success("Collection deleted");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to delete collection");
    },
  });

  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
  };
}
