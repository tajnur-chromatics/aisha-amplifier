import { api } from "@/services/api";
import type {
  CreateScheduleRequest,
  GetSchedulesParams,
  ScheduleListItem,
  ScheduleResponse,
  UpdateScheduleRequest,
  UpdateCustomPostCaptionRequest,
  UpdateCustomImageCaptionRequest,
  UpdateCustomReelCaptionRequest,
  UpdateCaptionResponse,
} from "../types";

const BASE_URL = "/ScheduleCustomPost";

/**
 * Fetch scheduled posts with optional filters
 * @param params - Query parameters for filtering
 * @param params.Platform - Filter by platform (facebook, instagram, tiktok)
 * @param params.IsPublished - Filter by publish status
 * @param params.userPageTokenId - Filter by specific page/account
 * @param params.WhenToPublishStart - Start of date range filter (ISO string)
 * @param params.WhenToPublishEnd - End of date range filter (ISO string)
 * @returns Array of scheduled posts with post preview data
 *
 * @example
 * // Fetch posts for a specific day
 * getSchedules({
 *   WhenToPublishStart: "2025-12-08T00:00:00Z",
 *   WhenToPublishEnd: "2025-12-08T23:59:59Z"
 * });
 *
 * @example
 * // Fetch posts for a week with platform filter
 * getSchedules({
 *   Platform: "instagram",
 *   WhenToPublishStart: "2025-12-08T00:00:00Z",
 *   WhenToPublishEnd: "2025-12-14T23:59:59Z"
 * });
 */
export const getSchedules = async (
  params?: GetSchedulesParams
): Promise<ScheduleListItem[]> => {
  const response = await api.get<ScheduleListItem[]>(BASE_URL, { params });
  return response.data;
};

/**
 * Create a new scheduled post
 * @param request - Schedule creation data
 * @returns API response with created schedule ID
 */
export const createSchedule = async (
  request: CreateScheduleRequest
): Promise<ScheduleResponse> => {
  const response = await api.post<ScheduleResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Update an existing scheduled post
 * @param request - Complete schedule data including ID
 * @returns API response with update confirmation
 */
export const updateSchedule = async (
  request: UpdateScheduleRequest
): Promise<ScheduleResponse> => {
  const response = await api.put<ScheduleResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Delete a scheduled post
 * @param id - Schedule ID to delete
 */
export const deleteSchedule = async (id: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${id}`);
};

/**
 * Helper function to parse image URLs JSON string
 * @param jsonString - JSON string containing image URLs array
 * @returns Parsed array of image URLs
 */
export const parseImageUrls = (jsonString: string | null): string[] => {
  if (!jsonString) return [];
  try {
    return JSON.parse(jsonString);
  } catch {
    return [];
  }
};

/**
 * Update caption for a custom post generator
 * @param request - Post generator ID and new caption
 * @returns API response with update confirmation
 */
export const updateCustomPostCaption = async (
  request: UpdateCustomPostCaptionRequest
): Promise<UpdateCaptionResponse> => {
  const response = await api.put<UpdateCaptionResponse>(
    "/CustomPostGenerator",
    request
  );
  return response.data;
};

/**
 * Update caption for a custom image generator
 * @param request - Image generator ID and new caption
 * @returns API response with update confirmation
 */
export const updateCustomImageCaption = async (
  request: UpdateCustomImageCaptionRequest
): Promise<UpdateCaptionResponse> => {
  const response = await api.put<UpdateCaptionResponse>(
    "/CustomImageGenerator",
    request
  );
  return response.data;
};

/**
 * Update caption for a custom reel generator
 * @param request - Reel generator ID and new caption
 * @returns API response with update confirmation
 */
export const updateCustomReelCaption = async (
  request: UpdateCustomReelCaptionRequest
): Promise<UpdateCaptionResponse> => {
  const response = await api.put<UpdateCaptionResponse>(
    "/CustomReelGenerator",
    request
  );
  return response.data;
};
