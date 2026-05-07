import { api } from "@/services/api";
import type {
  CustomPrompts,
  CustomPromptsListResponse,
  CreateCustomPromptsRequest,
  UpdateCustomPromptsRequest,
  CustomPromptsResponse,
} from "../types";

const BASE_URL = "/CustomPrompts";

/**
 * Get all custom prompts for the authenticated user
 */
export const getCustomPrompts = async (): Promise<CustomPromptsListResponse> => {
  const response = await api.get<CustomPromptsListResponse>(BASE_URL);
  return response.data;
};

/**
 * Get custom prompts by ID
 */
export const getCustomPromptsById = async (
  customPromptsId: number
): Promise<CustomPrompts> => {
  const response = await api.get<CustomPrompts>(
    `${BASE_URL}/${customPromptsId}`
  );
  return response.data;
};

/**
 * Get custom prompts by user page token ID
 */
export const getCustomPromptsByPageToken = async (
  userPageTokenId: number
): Promise<CustomPrompts | null> => {
  const response = await api.get<CustomPrompts>(
    `${BASE_URL}/page/${userPageTokenId}`
  );
  return response.data;
};

/**
 * Create new custom prompts configuration
 */
export const createCustomPrompts = async (
  request: CreateCustomPromptsRequest
): Promise<CustomPromptsResponse> => {
  const response = await api.post<CustomPromptsResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Update existing custom prompts configuration
 */
export const updateCustomPrompts = async (
  request: UpdateCustomPromptsRequest
): Promise<CustomPromptsResponse> => {
  const response = await api.put<CustomPromptsResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Delete custom prompts configuration
 */
export const deleteCustomPrompts = async (
  customPromptsId: number
): Promise<void> => {
  await api.delete(`${BASE_URL}/${customPromptsId}`);
};

/**
 * Test a prompt template with sample data
 */
export const testPromptTemplate = async (request: {
  template: string;
  variables: Record<string, string>;
}): Promise<string> => {
  const response = await api.post<{ output: string }>(
    `${BASE_URL}/test-template`,
    request
  );
  return response.data.output;
};

/**
 * Generate brand voice description using AI
 */
export const generateBrandVoiceDescription = async (request: {
  brandPersonalities: string[];
  communicationStyle: {
    formalityLevel: number;
    technicalLevel: number;
    narrativeLevel: number;
  };
  wordsToUse: string[];
}): Promise<string> => {
  const response = await api.post<{ description: string }>(
    `${BASE_URL}/generate-brand-voice`,
    request
  );
  return response.data.description;
};
