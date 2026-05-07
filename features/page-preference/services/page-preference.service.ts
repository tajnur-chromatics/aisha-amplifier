import { api } from "@/services/api";
import {
  PagePreference,
  PagePreferencesParams,
  CreatePagePreferenceRequest,
  CreatePagePreferenceResponse,
  UpdatePagePreferenceRequest,
  PaginationHeader,
} from "../types";

const BASE_URL = "/PagePreference";

/**
 * Get all page preferences with pagination
 */
export const getPagePreferences = async (
  params?: PagePreferencesParams
): Promise<{
  data: PagePreference[];
  pagination: PaginationHeader;
}> => {
  const response = await api.get<PagePreference[]>(BASE_URL, {
    params: {
      PageNumber: params?.PageNumber || 1,
      PageSize: params?.PageSize || 10,
      brandId: params?.brandId,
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

/**
 * Get a single page preference by ID
 */
export const getPagePreferenceById = async (
  pagePreferenceId: number
): Promise<PagePreference> => {
  const response = await api.get<PagePreference>(
    `${BASE_URL}/${pagePreferenceId}`
  );
  return response.data;
};

/**
 * Create a new page preference
 */
export const createPagePreference = async (
  request: CreatePagePreferenceRequest
): Promise<CreatePagePreferenceResponse> => {
  const response = await api.post<CreatePagePreferenceResponse>(
    BASE_URL,
    request
  );
  return response.data;
};

/**
 * Update an existing page preference
 */
export const updatePagePreference = async (
  request: UpdatePagePreferenceRequest
): Promise<void> => {
  await api.put(BASE_URL, request);
};

/**
 * Delete a page preference by ID
 */
export const deletePagePreference = async (
  pagePreferenceId: number
): Promise<void> => {
  await api.delete(`${BASE_URL}/${pagePreferenceId}`);
};
