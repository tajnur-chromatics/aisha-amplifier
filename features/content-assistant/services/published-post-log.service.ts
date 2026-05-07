import { api } from "@/services/api";
import type { PublishedPostLog, GenerationType } from "@/types/published-post-log";

const BASE_URL = "/PublishedPostLog";

/**
 * Get published post logs for a specific generator
 * @param generatorId - The ID of the generator (customImageGeneratorId, customReelGeneratorId, or customPostGeneratorId)
 * @param generationType - The type of generator ("Image", "Reel", or "Post")
 * @returns Array of published post logs
 */
export const getPublishedPostLogs = async (
  generatorId: number,
  generationType: GenerationType
): Promise<PublishedPostLog[]> => {
  // Map generation type to the correct query parameter
  const paramName =
    generationType === "Image"
      ? "CustomImageGeneratorId"
      : generationType === "Reel"
        ? "CustomReelGeneratorId"
        : "CustomPostGeneratorId";

  const response = await api.get<PublishedPostLog[]>(
    `${BASE_URL}/GetPublishedPostLog`,
    {
      params: {
        [paramName]: generatorId,
      },
    }
  );

  return response.data;
};
