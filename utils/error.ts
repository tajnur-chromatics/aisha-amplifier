/**
 * Utility functions for error handling and message extraction
 */

import { AxiosError } from 'axios';

/**
 * Type guard to check if an error is an Axios error
 */
export function isAxiosError<T = any>(error: unknown): error is AxiosError<T> {
  return (
    error !== null &&
    typeof error === 'object' &&
    'isAxiosError' in error &&
    (error as any).isAxiosError === true
  );
}

/**
 * Extracts response data from an error object
 * Returns null if the error is not an Axios error or has no response data
 */
export function extractErrorData<T = any>(error: unknown): T | null {
  if (isAxiosError<T>(error) && error.response?.data) {
    return error.response.data;
  }
  return null;
}

/**
 * Checks if an error response indicates that two-factor authentication is required
 */
export function hasRequiresTwoFactor(error: unknown): boolean {
  const data = extractErrorData<{ requiresTwoFactor?: boolean }>(error);
  return data?.requiresTwoFactor === true;
}

/**
 * Extracts login-specific error data with proper typing
 */
export function extractLoginErrorData(error: unknown): {
  message?: string;
  requiresTwoFactor?: boolean;
  isSuccess?: boolean;
  errors?: {
    username?: string[];
    password?: string[];
    email?: string[];
  };
} | null {
  return extractErrorData(error);
}

/**
 * Type for validation error objects
 */
interface ValidationError {
  code: string;
  description: string;
}

/**
 * Safely extracts error message from various error formats
 * Handles standard errors, Axios errors, and unknown error types
 */
export const getErrorMessage = (error: unknown): string => {
  if (!error) return "";

  // Try to extract from Axios error first
  const axiosErrorData = extractErrorData<ValidationError[] | { message?: string }>(error);

  // Handle array of validation errors (e.g., password validation)
  if (Array.isArray(axiosErrorData)) {
    const messages = axiosErrorData
      .filter((item): item is ValidationError =>
        item && typeof item === 'object' && 'description' in item
      )
      .map(item => item.description);

    if (messages.length > 0) {
      return messages.join(' ');
    }
  }

  // Handle object with message property
  if (axiosErrorData && !Array.isArray(axiosErrorData) && axiosErrorData.message) {
    return axiosErrorData.message;
  }

  // Check if it's an object with message property
  if (typeof error === "object" && error !== null) {
    // Check for Axios error with response.data array
    if (
      "response" in error &&
      typeof error.response === "object" &&
      error.response !== null &&
      "data" in error.response
    ) {
      const responseData = (error.response as { data: unknown }).data;

      // Handle array of validation errors
      if (Array.isArray(responseData)) {
        const messages = responseData
          .filter((item): item is ValidationError =>
            item && typeof item === 'object' && 'description' in item
          )
          .map(item => item.description);

        if (messages.length > 0) {
          return messages.join(' ');
        }
      }

      // Handle object with message
      if (typeof responseData === "object" && responseData !== null && "message" in responseData) {
        return (responseData as Record<string, unknown>).message as string;
      }

      // Handle string response data
      if (typeof responseData === "string") {
        return responseData;
      }
    }

    // Check for standard error message
    if ("message" in error && typeof error.message === "string") {
      return error.message;
    }
  }

  return "An error occurred";
};
