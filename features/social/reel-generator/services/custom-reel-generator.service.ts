import { api } from "@/services/api";
import type {
  CustomReelGenerator,
  CreateCustomReelGeneratorRequest,
  UpdateCustomReelGeneratorRequest,
  GetCustomReelGeneratorsParams,
  GetCustomReelGeneratorsResponse,
  PaginationInfo,
  CustomReelGeneratorResponse,
  ConnectedPage,
  PublishReelPostRequest,
  PublishReelPostResponse,
} from "../types";

const BASE_URL = "/CustomReelGenerator";

// Helper function to parse platformJson
export const parsePlatforms = (jsonString: string): string[] => {
  try {
    return JSON.parse(jsonString);
  } catch {
    return [];
  }
};

// Helper function to stringify platforms
export const stringifyPlatforms = (platforms: string[]): string => {
  return JSON.stringify(platforms);
};

export const getCustomReelGenerators = async (
  params?: GetCustomReelGeneratorsParams
): Promise<GetCustomReelGeneratorsResponse> => {
  const response = await api.get<CustomReelGenerator[]>(BASE_URL, { params });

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

export const getCustomReelGeneratorById = async (
  id: number
): Promise<CustomReelGenerator> => {
  const response = await api.get<CustomReelGenerator>(`${BASE_URL}/${id}`);
  return response.data;
};

export const createCustomReelGenerator = async (
  request: CreateCustomReelGeneratorRequest
): Promise<CustomReelGeneratorResponse> => {
  const response = await api.post<CustomReelGeneratorResponse>(
    BASE_URL,
    request
  );
  return response.data;
};

export const updateCustomReelGenerator = async (
  request: UpdateCustomReelGeneratorRequest
): Promise<void> => {
  await api.put(BASE_URL, request);
};

export const deleteCustomReelGenerator = async (id: number): Promise<void> => {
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
 * Publish custom reel post to selected page
 */
export const publishReelPost = async (
  request: PublishReelPostRequest
): Promise<PublishReelPostResponse> => {
  const response = await api.post<PublishReelPostResponse>(
    `${BASE_URL}/PublishCustomPost`,
    request
  );
  return response.data;
};
