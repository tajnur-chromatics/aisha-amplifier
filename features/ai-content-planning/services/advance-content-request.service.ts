import { api } from "@/services/api";
import type {
  AdvanceContentCreationRequest,
  AdvanceContentCreationRequestParams,
  CreateAdvanceContentRequest,
  UpdateAdvanceContentRequest,
} from "../types";

const BASE_URL = "/AdvanceContentCreationRequest";

export interface PaginationHeader {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

const DEFAULT_PAGINATION: PaginationHeader = {
  currentPage: 1,
  itemsPerPage: 50,
  totalItems: 0,
  totalPages: 0,
};

export const getAdvanceContentRequests = async (
  params: AdvanceContentCreationRequestParams,
): Promise<{
  data: AdvanceContentCreationRequest[];
  pagination: PaginationHeader;
}> => {
  const response = await api.get<AdvanceContentCreationRequest[]>(BASE_URL, {
    params: {
      BrandId: params.BrandId,
      Platform: params.Platform,
      StartDate: params.StartDate,
      EndDate: params.EndDate,
      PageNumber: params.PageNumber || 1,
      PageSize: params.PageSize || 50,
    },
  });

  const paginationHeader = response.headers["pagination"];
  let parsedPagination = DEFAULT_PAGINATION;

  if (paginationHeader) {
    try {
      parsedPagination = JSON.parse(paginationHeader) as PaginationHeader;
    } catch {
      parsedPagination = DEFAULT_PAGINATION;
    }
  }

  return {
    data: response.data,
    pagination: parsedPagination,
  };
};

export const getAdvanceContentRequestById = async (id: number): Promise<AdvanceContentCreationRequest> => {
  const response = await api.get<AdvanceContentCreationRequest>(`${BASE_URL}/${id}`);
  return response.data;
};

export const createAdvanceContentRequest = async (
  request: CreateAdvanceContentRequest,
): Promise<AdvanceContentCreationRequest> => {
  const response = await api.post<AdvanceContentCreationRequest>(BASE_URL, request);
  return response.data;
};

export const updateAdvanceContentRequest = async (request: UpdateAdvanceContentRequest): Promise<void> => {
  await api.put(BASE_URL, request);
};

export const deleteAdvanceContentRequest = async (id: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${id}`);
};
