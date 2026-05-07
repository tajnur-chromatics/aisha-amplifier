"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getErrorMessage } from "@/utils/error";

import {
  createKnowledgeItem,
  deleteKnowledgeItem,
  getKnowledgeItem,
  getKnowledgeItemChunks,
  getKnowledgeItems,
  updateKnowledgeItem,
} from "../services/knowledge-bank.service";
import type {
  CreateKnowledgeItemRequest,
  KnowledgeBankFilters,
  PaginationMeta,
  UpdateKnowledgeItemRequest,
} from "../types";

export const knowledgeKeys = {
  all: (brandId: number) => ["knowledge-bank", { brandId }] as const,
  list: (filters: KnowledgeBankFilters) => ["knowledge-bank", { brandId: filters.brandId }, "list", filters] as const,
  detail: (id: number) => ["knowledge-bank-item", id] as const,
  chunks: (id: number) => ["knowledge-bank-item", id, "chunks"] as const,
};

export function useKnowledgeBankItems(filters: KnowledgeBankFilters, enabled = true) {
  const query = useQuery({
    queryKey: knowledgeKeys.list(filters),
    queryFn: () => getKnowledgeItems(filters),
    enabled: enabled && filters.brandId > 0,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always" as const,
  });

  return {
    items: query.data?.data ?? [],
    pagination: query.data?.pagination as PaginationMeta | undefined,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function useKnowledgeBankItem(id: number, enabled = true) {
  return useQuery({
    queryKey: knowledgeKeys.detail(id),
    queryFn: () => getKnowledgeItem(id),
    enabled: enabled && id > 0,
  });
}

export function useKnowledgeBankChunks(id: number, enabled = true) {
  return useQuery({
    queryKey: knowledgeKeys.chunks(id),
    queryFn: () => getKnowledgeItemChunks(id),
    enabled: enabled && id > 0,
  });
}

export function useCreateKnowledgeItem(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: CreateKnowledgeItemRequest) => createKnowledgeItem(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: knowledgeKeys.all(brandId) });
      toast.success(res.message || "Knowledge item created");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to create knowledge item");
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}

export function useUpdateKnowledgeItem(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: UpdateKnowledgeItemRequest) => updateKnowledgeItem(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: knowledgeKeys.all(brandId) });
      queryClient.invalidateQueries({ queryKey: knowledgeKeys.detail(variables.knowledgeBankItemId) });
      toast.success("Knowledge item updated");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to update knowledge item");
    },
  });

  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
  };
}

export function useDeleteKnowledgeItem(brandId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id: number) => deleteKnowledgeItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: knowledgeKeys.all(brandId) });
      toast.success("Knowledge item deleted");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to delete knowledge item");
    },
  });

  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
  };
}
