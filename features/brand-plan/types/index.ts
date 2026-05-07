export interface BrandPlan {
  brandPlanId: number;
  planGoal: string;
  goalBreakdown: string;
  targetDate: string;
  isAiGenerated: boolean;
  userId: number;
  brandId: number;
}

export interface BrandPlanParams {
  BrandId: number;
  PageNumber?: number;
  PageSize?: number;
}

export interface PaginationHeader {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface OnDemandGeneratePlanResponse {
  id: number;
  data: unknown;
  isSuccess: boolean;
  message: string;
}
