import type {
  AllBrandsAnalyticsResponse,
  AnalyticsPeriod,
  BrandAnalyticsResponse,
} from "@/features/brand-analytics/types/brand-analytics.types";
import { api } from "@/services/api";

export async function getBrandAnalytics(brandId: number, period: AnalyticsPeriod): Promise<BrandAnalyticsResponse> {
  const response = await api.get<BrandAnalyticsResponse>(`/BrandAnalytics/${brandId}`, { params: { Period: period } });
  return response.data;
}

export async function getAllBrandsAnalytics(period: AnalyticsPeriod): Promise<AllBrandsAnalyticsResponse> {
  const response = await api.get<AllBrandsAnalyticsResponse>("/BrandAnalytics/all", { params: { Period: period } });
  return response.data;
}
