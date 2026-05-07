import { api } from "@/services/api";
import {
  BrandPlan,
  BrandPlanParams,
  OnDemandGeneratePlanResponse,
  PaginationHeader,
} from "../types";

const BASE_URL = "/BrandPlan";

export const getBrandPlans = async (
  params: BrandPlanParams
): Promise<{
  data: BrandPlan[];
  pagination: PaginationHeader;
}> => {
  const response = await api.get<BrandPlan[]>(BASE_URL, {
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

export const updateBrandPlan = async (
  data: BrandPlan,
): Promise<BrandPlan> => {
  const response = await api.put<BrandPlan>(BASE_URL, data);
  return response.data;
};

export const onDemandGeneratePlan = async (
  brandId: number
): Promise<OnDemandGeneratePlanResponse> => {
  const response = await api.post<OnDemandGeneratePlanResponse>(
    `${BASE_URL}/OnDemandGeneratePlan`,
    { brandId }
  );
  return response.data;
};
