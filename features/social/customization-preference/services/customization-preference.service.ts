import { api } from "@/services/api";
import type {
  CustomizationPreference,
  CreateCustomizationPreferenceRequest,
  CustomizationPreferenceResponse,
} from "../types";

const BASE_URL = "/CustomizationPreference";

/**
 * Helper: Parse JSON string array safely
 */
export const parseJsonArray = (jsonString: string): string[] => {
  try {
    const parsed = JSON.parse(jsonString);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to parse JSON array:", error);
    return [];
  }
};

/**
 * Helper: Stringify array to JSON
 */
export const stringifyArray = (arr: string[]): string => {
  return JSON.stringify(arr);
};

/**
 * Get customization preference for authenticated user
 * Returns single object (not paginated)
 */
export const getCustomizationPreference = async (): Promise<CustomizationPreference | null> => {
  try {
    const response = await api.get<CustomizationPreference>(BASE_URL);
    return response.data;
  } catch (error: unknown) {
    // If 404, 400, or "No Data Found" error, return null
    if (error && typeof error === "object" && "response" in error) {
      const err = error as { response?: { status?: number; data?: unknown } };

      // Handle 404
      if (err.response?.status === 404) {
        return null;
      }

      // Handle 400 with "No Data Found" message
      if (err.response?.status === 400) {
        const data = err.response.data;
        if (typeof data === "string" && data.toLowerCase().includes("no data found")) {
          return null;
        }
      }
    }
    throw error;
  }
};

/**
 * Save (create or update) customization preference
 * UPSERT operation - backend handles whether to create or update
 */
export const saveCustomizationPreference = async (
  request: CreateCustomizationPreferenceRequest
): Promise<CustomizationPreferenceResponse> => {
  const response = await api.post<CustomizationPreferenceResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Delete customization preference by ID
 * Returns 204 No Content on success
 */
export const deleteCustomizationPreference = async (
  customizationPreferenceId: number
): Promise<void> => {
  await api.delete(`${BASE_URL}/${customizationPreferenceId}`);
};
