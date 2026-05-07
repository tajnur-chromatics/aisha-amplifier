import { api } from "@/services/api";
import type {
  ApiResponse,
  CustomImageGenerator,
  CreateCustomImageGeneratorRequest,
  UpdateCustomImageGeneratorRequest,
  GetCustomImageGeneratorsParams,
  GetCustomImageGeneratorsResponse,
  PaginationInfo,
  ConnectedPage,
  PublishImagePostRequest,
  PublishImagePostResponse,
} from "../types";

const BASE_URL = "/CustomImageGenerator";

// Helper function to parse generated image URLs JSON
export const parseGeneratedImageUrls = (jsonString: string): string[] => {
  try {
    return JSON.parse(jsonString);
  } catch {
    return [];
  }
};

// Helper function to stringify image URLs array
export const stringifyImageUrls = (urls: string[]): string => {
  return JSON.stringify(urls);
};

// GET all custom image generators with pagination
export const getCustomImageGenerators = async (
  params?: GetCustomImageGeneratorsParams
): Promise<GetCustomImageGeneratorsResponse> => {
  const response = await api.get<CustomImageGenerator[]>(BASE_URL, { params });

  // Extract pagination from response headers
  const paginationHeader = response.headers["pagination"];
  const pagination: PaginationInfo = paginationHeader
    ? JSON.parse(paginationHeader)
    : {
        currentPage: 1,
        itemsPerPage: 10,
        totalItems: 0,
        totalPages: 1,
      };

  return {
    data: response.data,
    pagination,
  };
};

// GET single custom image generator by ID
export const getCustomImageGeneratorById = async (
  id: number
): Promise<CustomImageGenerator> => {
  const response = await api.get<CustomImageGenerator>(`${BASE_URL}/${id}`);
  return response.data;
};

// POST create new custom image generator
export const createCustomImageGenerator = async (
  request: CreateCustomImageGeneratorRequest
): Promise<ApiResponse> => {
  const response = await api.post<ApiResponse>(BASE_URL, request);
  return response.data;
};

// PUT update existing custom image generator
export const updateCustomImageGenerator = async (
  request: UpdateCustomImageGeneratorRequest
): Promise<void> => {
  await api.put(BASE_URL, request);
};

// DELETE custom image generator
export const deleteCustomImageGenerator = async (id: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${id}`);
};

/**
 * Get connected pages for the current user
 */
export const getConnectedPages = async (): Promise<ConnectedPage[]> => {
  const response = await api.get<ConnectedPage[]>("/SocialMedia/GetConnectedPages");
  return response.data;
};

/**
 * Publish custom image post to selected page
 */
export const publishImagePost = async (
  request: PublishImagePostRequest
): Promise<PublishImagePostResponse> => {
  const response = await api.post<PublishImagePostResponse>(
    `${BASE_URL}/PublishCustomPost`,
    request
  );
  return response.data;
};
