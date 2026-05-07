import { api } from "@/services/api";

import type {
  CreateKnowledgeItemRequest,
  KnowledgeBankChunk,
  KnowledgeBankFilters,
  KnowledgeBankItem,
  KnowledgeMutationResponse,
  PaginationMeta,
  UpdateKnowledgeItemRequest,
} from "../types";
import { DEFAULT_PAGINATION } from "../types";

export async function getKnowledgeItems(
  filters: KnowledgeBankFilters,
): Promise<{ data: KnowledgeBankItem[]; pagination: PaginationMeta }> {
  const params: Record<string, unknown> = {
    BrandId: filters.brandId,
    PageNumber: filters.pageNumber,
    PageSize: filters.pageSize,
  };

  if (filters.category != null) params.Category = filters.category;
  if (filters.status != null) params.Status = filters.status;
  if (filters.searchTerm) params.SearchTerm = filters.searchTerm;

  const response = await api.get<KnowledgeBankItem[]>("/KnowledgeBank", { params });

  const raw = response.headers["pagination"];
  const pagination: PaginationMeta = raw ? JSON.parse(raw as string) : DEFAULT_PAGINATION;

  return { data: response.data, pagination };
}

export async function getKnowledgeItem(id: number): Promise<KnowledgeBankItem> {
  const response = await api.get<KnowledgeBankItem>(`/KnowledgeBank/${id}`);
  return response.data;
}

export async function createKnowledgeItem(data: CreateKnowledgeItemRequest): Promise<KnowledgeMutationResponse> {
  const response = await api.post<KnowledgeMutationResponse>("/KnowledgeBank", data);
  return response.data;
}

export async function updateKnowledgeItem(data: UpdateKnowledgeItemRequest): Promise<void> {
  await api.put("/KnowledgeBank", data);
}

export async function deleteKnowledgeItem(id: number): Promise<void> {
  await api.delete(`/KnowledgeBank/${id}`);
}

export async function getKnowledgeItemChunks(id: number): Promise<KnowledgeBankChunk[]> {
  const response = await api.get<KnowledgeBankChunk[]>(`/KnowledgeBank/${id}/chunks`);
  return response.data;
}
