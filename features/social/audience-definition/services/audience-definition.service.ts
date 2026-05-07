import { api } from "@/services/api";
import type {
  AudienceDefinition,
  AudienceDefinitionsResponse,
  CreateAudienceDefinitionRequest,
  UpdateAudienceDefinitionRequest,
  AudienceDefinitionResponse,
} from "../types";

const BASE_URL = "/AudienceDefinition";

/**
 * Get all audience definitions for the authenticated user
 */
export const getAudienceDefinitions = async (): Promise<AudienceDefinitionsResponse> => {
  const response = await api.get<AudienceDefinitionsResponse>(BASE_URL);
  return response.data;
};

/**
 * Get audience definition by ID
 */
export const getAudienceDefinitionById = async (
  audienceDefinitionId: number
): Promise<AudienceDefinition> => {
  const response = await api.get<AudienceDefinition>(
    `${BASE_URL}/${audienceDefinitionId}`
  );
  return response.data;
};

/**
 * Get audience definition by user page token ID
 */
export const getAudienceDefinitionByPageToken = async (
  userPageTokenId: number
): Promise<AudienceDefinition | null> => {
  const response = await api.get<AudienceDefinition>(
    `${BASE_URL}/page/${userPageTokenId}`
  );
  return response.data;
};

/**
 * Create a new audience definition
 */
export const createAudienceDefinition = async (
  request: CreateAudienceDefinitionRequest
): Promise<AudienceDefinitionResponse> => {
  const response = await api.post<AudienceDefinitionResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Update an existing audience definition
 */
export const updateAudienceDefinition = async (
  request: UpdateAudienceDefinitionRequest
): Promise<AudienceDefinitionResponse> => {
  const response = await api.put<AudienceDefinitionResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Delete an audience definition
 */
export const deleteAudienceDefinition = async (
  audienceDefinitionId: number
): Promise<void> => {
  await api.delete(`${BASE_URL}/${audienceDefinitionId}`);
};

/**
 * Generate AI persona description based on provided data
 */
export const generatePersonaDescription = async (
  request: Partial<CreateAudienceDefinitionRequest>
): Promise<string> => {
  const response = await api.post<{ description: string }>(
    `${BASE_URL}/generate-persona`,
    request
  );
  return response.data.description;
};
