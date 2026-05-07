import { api } from "@/services/api";
import type {
  CustomPostGenerator,
  CreateCustomPostGeneratorRequest,
  UpdateCustomPostGeneratorRequest,
  CustomPostGeneratorResponse,
  GetCustomPostGeneratorsParams,
  PaginationInfo,
  PlatformType,
  SentimentAnalysis,
  ConnectedPage,
  PublishPostRequest,
  PublishPostResponse,
} from "../types";

const BASE_URL = "/CustomPostGenerator";

/**
 * Platform JSON helper functions
 */
export const parsePlatformJson = (jsonString: string): PlatformType[] => {
  try {
    return JSON.parse(jsonString);
  } catch {
    return [];
  }
};

export const stringifyPlatforms = (platforms: PlatformType[]): string => {
  return JSON.stringify(platforms);
};

/**
 * Sentiment Analysis JSON helper functions
 */
export const parseSentimentAnalysisJson = (
  jsonString: string | null
): SentimentAnalysis | null => {
  if (!jsonString) return null;

  try {
    const parsed = JSON.parse(jsonString);
    return parsed as SentimentAnalysis;
  } catch (error) {
    console.error("Failed to parse sentimentAnalysisJson:", error);
    return null;
  }
};

/**
 * Get all custom post generators with pagination
 */
export const getCustomPostGenerators = async (
  params?: GetCustomPostGeneratorsParams
): Promise<{ data: CustomPostGenerator[]; pagination: PaginationInfo }> => {
  const response = await api.get<CustomPostGenerator[]>(BASE_URL, { params });

  // Extract pagination from response headers
  const paginationHeader = response.headers["pagination"];
  const pagination: PaginationInfo = paginationHeader
    ? JSON.parse(paginationHeader)
    : {
        currentPage: 1,
        itemsPerPage: 10,
        totalItems: response.data.length,
        totalPages: 1,
      };

  return {
    data: response.data,
    pagination,
  };
};

/**
 * Get custom post generator by ID
 */
export const getCustomPostGeneratorById = async (
  id: number
): Promise<CustomPostGenerator> => {
  const response = await api.get<CustomPostGenerator>(`${BASE_URL}/${id}`);
  return response.data;
};

/**
 * Create new custom post generator
 */
export const createCustomPostGenerator = async (
  request: CreateCustomPostGeneratorRequest
): Promise<CustomPostGeneratorResponse> => {
  const response = await api.post<CustomPostGeneratorResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Update existing custom post generator
 */
export const updateCustomPostGenerator = async (
  request: UpdateCustomPostGeneratorRequest
): Promise<void> => {
  await api.put(BASE_URL, request);
};

/**
 * Delete custom post generator
 */
export const deleteCustomPostGenerator = async (id: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${id}`);
};

/**
 * Toggle favorite status
 */
export const toggleFavorite = async (
  id: number,
  isFavorite: boolean
): Promise<void> => {
  // This would be implemented if there's a specific endpoint
  // For now, we'll use the update endpoint
  const post = await getCustomPostGeneratorById(id);

  // Ensure all required fields are properly converted
  const platformJson = post.platformJson || "[]";

  await updateCustomPostGenerator({
    customPostGeneratorId: post.customPostGeneratorId,
    userId: post.userId,
    topic: post.topic,
    additionalContext: post.additionalContext,
    tone: post.tone,
    customTone: post.customTone,
    postLanguage: post.postLanguage,
    wordCount: post.wordCount,
    targetAudience: post.targetAudience,
    ageGroup: post.ageGroup,
    gender: post.gender,
    includeHashtags: post.includeHashtags,
    maxHashtags: post.maxHashtags,
    customHashtags: post.customHashtags,
    includeEmojis: post.includeEmojis,
    includeCallToAction: post.includeCallToAction,
    callToActionType: post.callToActionType,
    customCTA: post.customCTA,
    platformJson,
    contentStyle: post.contentStyle,
    addPersonalTouch: post.addPersonalTouch,
    keywords: post.keywords,
    avoidWords: post.avoidWords,
    generatedContent: post.generatedContent,
    generatedOnUtc: post.generatedOnUtc,
    isFavorite,
    userNotes: post.userNotes,
    sentimentAnalysisJson: post.sentimentAnalysisJson,
    userPageTokenId: post.userPageTokenId,
  });
};

/**
 * Get connected pages for the current user
 */
export const getConnectedPages = async (): Promise<ConnectedPage[]> => {
  const response = await api.get<ConnectedPage[]>("/SocialMedia/GetConnectedPages");
  return response.data;
};

/**
 * Publish custom post to selected page
 */
export const publishCustomPost = async (
  request: PublishPostRequest
): Promise<PublishPostResponse> => {
  const response = await api.post<PublishPostResponse>(
    `${BASE_URL}/PublishCustomPost`,
    request
  );
  return response.data;
};
