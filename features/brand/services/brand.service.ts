import { api } from "@/services/api";
import {
  ActiveStatusRequest,
  BestContentChartData,
  Brand,
  BrandsParams,
  CreateBrandRequest,
  CreateBrandResponse,
  DataCollectionStatus,
  OnboardingStatus,
  PaginationHeader,
  RegenerateBrandDescriptionResponse,
  UpdateBrandRequest,
  UserSocialToken,
} from "../types";

const BASE_URL = "/Brand";

/**
 * Get all brands with pagination
 */
export const getBrands = async (
  params?: BrandsParams,
): Promise<{
  data: Brand[];
  pagination: PaginationHeader;
}> => {
  const response = await api.get<Brand[]>(BASE_URL, {
    params: {
      PageNumber: params?.PageNumber || 1,
      PageSize: params?.PageSize || 10,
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
 * Get a single brand by ID
 */
export const getBrandById = async (brandId: number): Promise<Brand> => {
  const response = await api.get<Brand>(`${BASE_URL}/${brandId}`);
  return response.data;
};

/**
 * Create a new brand
 */
export const createBrand = async (request: CreateBrandRequest): Promise<CreateBrandResponse> => {
  const response = await api.post<CreateBrandResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Update an existing brand
 */
export const updateBrand = async (request: UpdateBrandRequest): Promise<void> => {
  await api.put(BASE_URL, request);
};

/**
 * Delete a brand
 */
export const deleteBrand = async (brandId: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${brandId}`);
};

/**
 * Update active status for one or more brands
 */
export const updateActiveStatus = async (request: ActiveStatusRequest): Promise<void> => {
  await api.put(`${BASE_URL}/active-status`, request);
};

/**
 * Get connected pages for a brand
 */
export const getConnectedPages = async (brandId: number): Promise<UserSocialToken[]> => {
  const response = await api.get<UserSocialToken[]>(`${BASE_URL}/${brandId}/connected-pages`);
  return response.data;
};

/**
 * Trigger data collection for a brand
 */
export const triggerDataCollection = async (brandId: number): Promise<void> => {
  await api.post("/userdatacollection/collect-brand-data", { brandId });
};

/**
 * Get data collection status for a brand
 */
export const getDataCollectionStatus = async (brandId: number): Promise<DataCollectionStatus[]> => {
  const response = await api.get<DataCollectionStatus[]>(`${BASE_URL}/${brandId}/data-collection-status`);
  return response.data;
};

/**
 * Get onboarding status for a brand
 */
export const getOnboardingStatus = async (brandId: number): Promise<OnboardingStatus> => {
  const response = await api.get<OnboardingStatus>(`${BASE_URL}/${brandId}/onboarding-status`);
  return response.data;
};

/**
 * Get best content chart data for a brand
 */
export const getBestContentChartData = async (brandId: number): Promise<BestContentChartData> => {
  const response = await api.get<BestContentChartData>(`${BASE_URL}/${brandId}/best-content-chart-data`);
  return response.data;
};

/**
 * Regenerate brand description using AI
 */
export const regenerateBrandDescription = async (
  brandId: number,
  brandDesc: string,
): Promise<RegenerateBrandDescriptionResponse> => {
  const response = await api.get<RegenerateBrandDescriptionResponse>(`${BASE_URL}/regenerate-brand-desc`, {
    params: {
      BrandId: brandId,
      BrandDesc: brandDesc,
    },
  });
  return response.data;
};
