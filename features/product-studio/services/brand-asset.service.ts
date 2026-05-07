import { api } from "@/services/api";
import type {
  AssetFilters,
  BrandAsset,
  BulkCreateAssetsRequest,
  CreateAssetRequest,
  MutationResponse,
  PaginationMeta,
  UpdateAssetRequest,
  UpdateAssetTagsRequest,
} from "../types";
import { DEFAULT_PAGINATION } from "../types";

export async function getAssets(filters: AssetFilters): Promise<{ data: BrandAsset[]; pagination: PaginationMeta }> {
  const params: Record<string, unknown> = {
    brandId: filters.brandId,
    pageNumber: filters.pageNumber,
    pageSize: filters.pageSize,
  };

  if (filters.assetCollectionId != null) params.assetCollectionId = filters.assetCollectionId;
  if (filters.userPageTokenId != null) params.userPageTokenId = filters.userPageTokenId;
  if (filters.createdBySource != null) params.createdBySource = filters.createdBySource;
  if (filters.status != null) params.status = filters.status;
  if (filters.assetType != null) params.assetType = filters.assetType;
  if (filters.searchTerm) params.searchTerm = filters.searchTerm;

  const response = await api.get<BrandAsset[]>("/BrandAsset", { params });

  const raw = response.headers["pagination"];
  const pagination: PaginationMeta = raw ? JSON.parse(raw as string) : DEFAULT_PAGINATION;

  return { data: response.data, pagination };
}

export async function getAsset(id: number): Promise<BrandAsset> {
  const response = await api.get<BrandAsset>(`/BrandAsset/${id}`);
  return response.data;
}

export async function createAsset(data: CreateAssetRequest): Promise<MutationResponse> {
  const response = await api.post<MutationResponse>("/BrandAsset", data);
  return response.data;
}

export async function bulkCreateAssets(data: BulkCreateAssetsRequest): Promise<MutationResponse> {
  const response = await api.post<MutationResponse>("/BrandAsset/bulk", data);
  return response.data;
}

export async function bulkDeleteAssets(ids: number[]): Promise<MutationResponse> {
  const response = await api.delete<MutationResponse>("/BrandAsset/bulk", { data: ids });
  return response.data;
}

export async function updateAsset(data: UpdateAssetRequest): Promise<void> {
  await api.put("/BrandAsset", data);
}

export async function deleteAsset(id: number): Promise<void> {
  await api.delete(`/BrandAsset/${id}`);
}

export async function updateAssetTags(data: UpdateAssetTagsRequest): Promise<void> {
  await api.put("/BrandAsset/tags", data);
}
