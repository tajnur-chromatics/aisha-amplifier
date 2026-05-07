import {
  CheckoutSessionResponse,
  CreateCheckoutSessionPayload,
  CreditPackage,
} from "@/features/billing/types/credit-package-types";
import {
  CreditUsageSummary,
  CreditUsageSummaryPaginationHeader,
  CreditUsageSummaryParams,
} from "@/features/billing/types/credit-usage-summary-types";
import { CreditUsage, CreditUsageParams, PaginationHeader } from "@/features/billing/types/credit-usage-types";
import { UserCreditResponse } from "@/features/billing/types/user-credit-types";
import { api } from "@/services/api";

export const getUserCredit = async (): Promise<UserCreditResponse> => {
  const response = await api.get<UserCreditResponse>("/Billing/user-credit");
  return response.data;
};

const parsePaginationHeader = (headers: Record<string, unknown>): PaginationHeader => {
  const paginationHeader = headers["pagination"];
  if (typeof paginationHeader === "string") {
    try {
      return JSON.parse(paginationHeader);
    } catch {
      console.error("Failed to parse pagination header");
    }
  }
  return { currentPage: 1, itemsPerPage: 10, totalItems: 0, totalPages: 0 };
};

const parseSummaryPaginationHeader = (headers: Record<string, unknown>): CreditUsageSummaryPaginationHeader => {
  const paginationHeader = headers["pagination"];
  if (typeof paginationHeader === "string") {
    try {
      return JSON.parse(paginationHeader);
    } catch {
      // Log error and return safe defaults - consistent with parsePaginationHeader pattern
      console.error("Failed to parse summary pagination header");
    }
  }
  // Return safe defaults to prevent UI crashes on malformed response
  return { currentPage: 1, itemsPerPage: 10, totalItems: 0, totalPages: 0 };
};

export const getCreditUsage = async (
  params?: CreditUsageParams,
): Promise<{ data: CreditUsage[]; pagination: PaginationHeader }> => {
  const response = await api.get<CreditUsage[]>("/Billing/credit-usage", { params });
  return { data: response.data, pagination: parsePaginationHeader(response.headers) };
};

export const getAdminCreditUsage = async (
  userId: number,
  params?: CreditUsageParams,
): Promise<{ data: CreditUsage[]; pagination: PaginationHeader }> => {
  const response = await api.get<CreditUsage[]>("/Billing/credit-usage/admin", {
    params: { ...params, UserId: userId },
  });
  return { data: response.data, pagination: parsePaginationHeader(response.headers) };
};

export const getCreditUsageSummary = async (
  params?: CreditUsageSummaryParams,
): Promise<{ data: CreditUsageSummary[]; pagination: CreditUsageSummaryPaginationHeader }> => {
  const response = await api.get<CreditUsageSummary[]>("/Billing/credit-usage-summary", { params });
  return { data: response.data, pagination: parseSummaryPaginationHeader(response.headers) };
};

export const getAdminCreditUsageSummary = async (
  userId: number,
  params?: CreditUsageSummaryParams,
): Promise<{ data: CreditUsageSummary[]; pagination: CreditUsageSummaryPaginationHeader }> => {
  const response = await api.get<CreditUsageSummary[]>("/Billing/credit-usage-summary/admin", {
    params: { ...params, UserId: userId },
  });
  return { data: response.data, pagination: parseSummaryPaginationHeader(response.headers) };
};

export const getAdminUserCredit = async (userId: number): Promise<UserCreditResponse> => {
  const response = await api.get<UserCreditResponse>("/Billing/user-credit/admin", {
    params: { UserId: userId },
  });
  return response.data;
};

export const getCreditPackages = async (): Promise<CreditPackage[]> => {
  const response = await api.get<CreditPackage[]>("/CreditPackage", {
    params: { IsActive: true },
  });
  return response.data;
};

export const createCheckoutSession = async (
  payload: CreateCheckoutSessionPayload,
): Promise<CheckoutSessionResponse> => {
  const response = await api.post<CheckoutSessionResponse>("/Stripe/checkout-session", payload);
  return response.data;
};
