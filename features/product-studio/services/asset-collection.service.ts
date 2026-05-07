import { api } from "@/services/api";
import type {
  AssetCollection,
  CollectionFilters,
  CreateCollectionRequest,
  MutationResponse,
  PaginationMeta,
  UpdateCollectionRequest,
} from "../types";
import { DEFAULT_PAGINATION } from "../types";

export async function getCollections(
  filters: CollectionFilters,
): Promise<{ data: AssetCollection[]; pagination: PaginationMeta }> {
  const response = await api.get<AssetCollection[]>("/AssetCollection", {
    params: {
      brandId: filters.brandId,
      pageNumber: filters.pageNumber ?? 1,
      pageSize: filters.pageSize ?? 50,
      includeArchived: filters.includeArchived ?? false,
    },
  });

  const raw = response.headers["pagination"];
  const pagination: PaginationMeta = raw ? JSON.parse(raw as string) : DEFAULT_PAGINATION;

  return { data: response.data, pagination };
}

export async function getCollection(id: number): Promise<AssetCollection> {
  const response = await api.get<AssetCollection>(`/AssetCollection/${id}`);
  return response.data;
}

export async function createCollection(data: CreateCollectionRequest): Promise<MutationResponse> {
  const response = await api.post<MutationResponse>("/AssetCollection", data);
  return response.data;
}

export async function updateCollection(data: UpdateCollectionRequest): Promise<void> {
  await api.put("/AssetCollection", data);
}

export async function deleteCollection(id: number): Promise<void> {
  await api.delete(`/AssetCollection/${id}`);
}
