import { api } from "@/services/api";
import {
  CreateProductWorkbenchDto,
  PaginationHeader,
  ProductWorkbench,
  ProductWorkbenchParams,
  UpdateProductWorkbenchDto,
} from "../types";

const BASE_URL = "/ProductWorkbench";

export const getProductWorkbenches = async (
  params: ProductWorkbenchParams,
): Promise<{
  data: ProductWorkbench[];
  pagination: PaginationHeader;
}> => {
  const response = await api.get<ProductWorkbench[]>(BASE_URL, {
    params: {
      BrandId: params.BrandId,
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

export const getProductWorkbench = async (id: number): Promise<ProductWorkbench> => {
  const response = await api.get<ProductWorkbench>(`${BASE_URL}/${id}`);
  return response.data;
};

export const createProductWorkbench = async (data: CreateProductWorkbenchDto): Promise<ProductWorkbench> => {
  const response = await api.post<ProductWorkbench>(BASE_URL, data);
  return response.data;
};

export const updateProductWorkbench = async (data: UpdateProductWorkbenchDto): Promise<ProductWorkbench> => {
  const response = await api.put<ProductWorkbench>(BASE_URL, data);
  return response.data;
};

export const deleteProductWorkbench = async (id: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${id}`);
};
