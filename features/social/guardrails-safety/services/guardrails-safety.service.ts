import { api } from "@/services/api";
import type {
  GuardrailsSafety,
  GuardrailsSafetyListResponse,
  CreateGuardrailsSafetyRequest,
  UpdateGuardrailsSafetyRequest,
  GuardrailsSafetyResponse,
} from "../types";

const BASE_URL = "/GuardrailsAndSafety";

/**
 * Get all guardrails & safety configurations for the authenticated user
 */
export const getGuardrailsSafety =
  async (): Promise<GuardrailsSafetyListResponse> => {
    const response = await api.get<GuardrailsSafetyListResponse>(BASE_URL);
    return response.data;
  };

/**
 * Get guardrails & safety by ID
 */
export const getGuardrailsSafetyById = async (
  guardrailsAndSafetyId: number
): Promise<GuardrailsSafety> => {
  const response = await api.get<GuardrailsSafety>(
    `${BASE_URL}/${guardrailsAndSafetyId}`
  );
  return response.data;
};

/**
 * Get guardrails & safety by user page token ID
 */
export const getGuardrailsSafetyByPageToken = async (
  userPageTokenId: number
): Promise<GuardrailsSafety | null> => {
  const response = await api.get<GuardrailsSafety>(
    `${BASE_URL}/page/${userPageTokenId}`
  );
  return response.data;
};

/**
 * Create new guardrails & safety configuration
 */
export const createGuardrailsSafety = async (
  request: CreateGuardrailsSafetyRequest
): Promise<GuardrailsSafetyResponse> => {
  const response = await api.post<GuardrailsSafetyResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Update existing guardrails & safety configuration
 */
export const updateGuardrailsSafety = async (
  request: UpdateGuardrailsSafetyRequest
): Promise<GuardrailsSafetyResponse> => {
  const response = await api.put<GuardrailsSafetyResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Delete guardrails & safety configuration
 */
export const deleteGuardrailsSafety = async (
  guardrailsAndSafetyId: number
): Promise<void> => {
  await api.delete(`${BASE_URL}/${guardrailsAndSafetyId}`);
};
