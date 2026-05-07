import { api } from "@/services/api";
import {
  CreateProductWorkbenchAssetDto,
  PaginationHeader,
  ProductWorkbenchAsset,
  ProductWorkbenchAssetParams,
  UpdateProductWorkbenchAssetDto,
} from "../types";

const BASE_URL = "/ProductWorkbenchAsset";

export const getProductWorkbenchAssets = async (
  params: ProductWorkbenchAssetParams,
): Promise<{
  data: ProductWorkbenchAsset[];
  pagination: PaginationHeader;
}> => {
  const response = await api.get<ProductWorkbenchAsset[]>(BASE_URL, {
    params: {
      ProductWorkbenchId: params.ProductWorkbenchId,
      Type: params.Type,
      AssetSource: params.AssetSource,
      PageNumber: params.PageNumber || 1,
      PageSize: params.PageSize || 10,
    },
  });

  const paginationHeader = response.headers["pagination"];
  const parsedPagination: PaginationHeader = paginationHeader
    ? JSON.parse(paginationHeader)
    : {
        currentPage: 1,
        itemsPerPage: 10,
        totalItems: 0,
        totalPages: 0,
      };

  return {
    data: response.data,
    pagination: parsedPagination,
  };
};

export const getProductWorkbenchAsset = async (id: number): Promise<ProductWorkbenchAsset> => {
  const response = await api.get<ProductWorkbenchAsset>(`${BASE_URL}/${id}`);
  return response.data;
};

export const createProductWorkbenchAsset = async (
  data: CreateProductWorkbenchAssetDto,
): Promise<ProductWorkbenchAsset> => {
  const response = await api.post<ProductWorkbenchAsset>(BASE_URL, data);
  return response.data;
};

export const updateProductWorkbenchAsset = async (
  data: UpdateProductWorkbenchAssetDto,
): Promise<ProductWorkbenchAsset> => {
  const response = await api.put<ProductWorkbenchAsset>(BASE_URL, data);
  return response.data;
};

export const deleteProductWorkbenchAsset = async (id: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${id}`);
};
