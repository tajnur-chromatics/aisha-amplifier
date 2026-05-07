import {
  AishaLedgerEntry,
  AishaLedgerParams,
  AishaLedgerSummary,
  PaginationMetadata,
} from "@/features/aisha-ledger/types";
import { api } from "@/services/api";

/**
 * Parse the pagination header from API response.
 * Returns safe defaults if header is missing or malformed.
 */
const parsePaginationHeader = (headers: Record<string, unknown>): PaginationMetadata => {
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

/**
 * Fetch paginated AishaLedger entries with optional filters.
 * GET /BentoLedger
 */
export const getAishaLedger = async (
  params: AishaLedgerParams,
): Promise<{ data: AishaLedgerEntry[]; pagination: PaginationMetadata }> => {
  const queryParams = new URLSearchParams();

  queryParams.append("PageNumber", params.PageNumber.toString());
  queryParams.append("PageSize", params.PageSize.toString());

  if (params.UserId !== undefined) queryParams.append("UserId", params.UserId.toString());
  if (params.UserName) queryParams.append("UserName", params.UserName);
  if (params.UserEmail) queryParams.append("UserEmail", params.UserEmail);
  if (params.StartDate) queryParams.append("StartDate", params.StartDate);
  if (params.EndDate) queryParams.append("EndDate", params.EndDate);

  const response = await api.get<AishaLedgerEntry[]>(`/BentoLedger?${queryParams.toString()}`);

  return {
    data: response.data,
    pagination: parsePaginationHeader(response.headers),
  };
};

/**
 * Fetch AishaLedger summary for a specific user.
 * GET /BentoLedger/summary?userId={id}
 */
export const getAishaLedgerSummary = async (userId?: number): Promise<AishaLedgerSummary> => {
  const params: Record<string, number> = {};
  if (userId !== undefined) {
    params.userId = userId;
  }
  const response = await api.get<AishaLedgerSummary>(`/BentoLedger/summary`, {
    params,
  });
  return response.data;
};
