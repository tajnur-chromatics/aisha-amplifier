import { api } from "@/services/api";
import type {
  TargetAudience,
  CreateTargetAudienceRequest,
  UpdateTargetAudienceRequest,
  TargetAudienceResponse,
  TargetAudienceListResponse,
  PaginationMetadata,
} from "../types";

const BASE_URL = "/TargetAudience";

/**
 * Parse pagination metadata from response headers
 */
const parsePaginationHeaders = (headers: unknown): PaginationMetadata => {
  const headersObj = headers as Record<string, string>;
  const paginationHeader = headersObj["pagination"];
  if (paginationHeader) {
    try {
      return JSON.parse(paginationHeader);
    } catch (error) {
      console.error("Failed to parse pagination header:", error);
    }
  }

  // Default pagination if header missing or invalid
  return {
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    totalPages: 1,
  };
};

/**
 * Get all target audiences for the authenticated user
 */
export const getTargetAudiences = async (
  page: number = 1
): Promise<TargetAudienceListResponse> => {
  const response = await api.get<TargetAudience[]>(BASE_URL, {
    params: { page },
  });

  return {
    items: response.data,
    pagination: parsePaginationHeaders(response.headers),
  };
};

/**
 * Get target audience by ID
 */
export const getTargetAudienceById = async (
  targetAudienceId: number
): Promise<TargetAudience> => {
  const response = await api.get<TargetAudience>(
    `${BASE_URL}/${targetAudienceId}`
  );
  return response.data;
};

/**
 * Create a new target audience
 */
export const createTargetAudience = async (
  request: CreateTargetAudienceRequest
): Promise<TargetAudienceResponse> => {
  const response = await api.post<TargetAudienceResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Update an existing target audience
 */
export const updateTargetAudience = async (
  request: UpdateTargetAudienceRequest
): Promise<void> => {
  await api.put(BASE_URL, request);
};

/**
 * Delete a target audience
 */
export const deleteTargetAudience = async (
  targetAudienceId: number
): Promise<void> => {
  await api.delete(`${BASE_URL}/${targetAudienceId}`);
};
