import { api } from "@/services/api";
import type {
  PostingTimeResponse,
  UpsertPostingTimeRequest,
  GetPostingTimesParams,
} from "../types";

const BASE_URL = "/PostingTime";

/**
 * Upsert posting time data for an account
 * Ensures posting time data exists before fetching recommendations
 *
 * @param request - Contains userPageTokenId
 * @returns Promise that resolves when upsert is complete
 */
export const upsertPostingTime = async (
  request: UpsertPostingTimeRequest
): Promise<void> => {
  await api.post(`${BASE_URL}/upsert`, request);
};

/**
 * Fetch AI-recommended posting times for an account
 *
 * @param params - Query parameters including UserPageTokenId
 * @returns Array of recommended posting time slots
 *
 * @example
 * const times = await getPostingTimes({
 *   UserPageTokenId: 29,
 *   PageNumber: 1,
 *   PageSize: 100
 * });
 */
export const getPostingTimes = async (
  params: GetPostingTimesParams
): Promise<PostingTimeResponse[]> => {
  const queryParams: Record<string, number> = {
    PageNumber: params.PageNumber ?? 1,
    PageSize: params.PageSize ?? 100,
  };
  if (params.UserPageTokenId) {
    queryParams.UserPageTokenId = params.UserPageTokenId;
  }
  const response = await api.get<PostingTimeResponse[]>(BASE_URL, {
    params: queryParams,
  });
  return response.data;
};
