import { api } from "@/services/api";
import type { SafetyGuardrails } from "../types";
import type { SafetyGuardrailsFormData } from "../validation";

const ENDPOINTS = {
  SAFETY_GUARDRAILS: "/GuardrailsAndSafety",
  SAFETY_GUARDRAILS_BY_ID: (id: number) => `/GuardrailsAndSafety/${id}`,
};

export const parseJsonArray = (jsonString: string): string[] => {
  try {
    return JSON.parse(jsonString);
  } catch {
    return [];
  }
};

export const stringifyArray = (array: string[]): string => {
  return JSON.stringify(array);
};

/**
 * Transform API data to form data
 * Maps backend API structure to frontend form structure with Zod validation
 */
export const transformToFormData = (
  data: SafetyGuardrails
): SafetyGuardrailsFormData => {
  return {
    // Optional fields (populated from API)
    requireManualReviewForAllPosts: data.requireManualReviewForAllPosts,
    autoApprovalConfidenceThreshold: data.autoApprovalConfidenceThreshold,

    // Required field
    profanityFilterLevel: data.profanityFilterLevel,

    // Optional detection toggles
    detectOffensiveLanguage: data.detectOffensiveLanguage,
    detectViolence: data.detectViolence,
    detectHateSpeech: data.detectHateSpeech,
    detectAdultContent: data.detectAdultContent,
    detectMisinformation: data.detectMisinformation,
    detectPoliticalBias: data.detectPoliticalBias,

    // Optional disclaimer toggle
    autoAddDisclaimer: data.autoAddDisclaimer,

    // Required array field (API returns comma-separated string)
    disclaimerType: data.disclaimerType
      ? data.disclaimerType.split(",").map((s) => s.trim())
      : [],

    // Optional privacy toggles
    blockPersonalDataInPosts: data.blockPersonalDataInPosts,
    detectSensitivePersonalInfo: data.detectSensitivePersonalInfo,

    // Required array fields (API returns JSON strings)
    forbiddenTopics: parseJsonArray(data.forbiddenTopicJson),
    forbiddenKeywords: parseJsonArray(data.forbiddenKeywordsJson),
    sensitiveTopicWarnings: parseJsonArray(data.sensitiveTopicWarningJson),

    // Optional logging toggles
    logAllFlaggedContent: data.logAllFlaggedContent,
    notifyAdminOnViolation: data.notifyAdminOnViolation,
  };
};

export const transformToApiData = (
  formData: SafetyGuardrailsFormData
): Omit<SafetyGuardrails, "guardrailsAndSafetyId"> => {
  return {
    // Optional fields with defaults
    requireManualReviewForAllPosts: formData.requireManualReviewForAllPosts ?? false,
    autoApprovalConfidenceThreshold: formData.autoApprovalConfidenceThreshold ?? 75,

    // Required field
    profanityFilterLevel: formData.profanityFilterLevel,

    // Optional detection toggles with defaults
    detectOffensiveLanguage: formData.detectOffensiveLanguage ?? true,
    detectViolence: formData.detectViolence ?? true,
    detectHateSpeech: formData.detectHateSpeech ?? true,
    detectAdultContent: formData.detectAdultContent ?? true,
    detectMisinformation: formData.detectMisinformation ?? true,
    detectPoliticalBias: formData.detectPoliticalBias ?? false,

    // Optional disclaimer toggle with default
    autoAddDisclaimer: formData.autoAddDisclaimer ?? true,

    // Required array field
    disclaimerType: formData.disclaimerType.join(", "),

    // Optional privacy toggles with defaults
    blockPersonalDataInPosts: formData.blockPersonalDataInPosts ?? true,
    detectSensitivePersonalInfo: formData.detectSensitivePersonalInfo ?? true,

    // Required array fields
    forbiddenTopicJson: stringifyArray(formData.forbiddenTopics),
    forbiddenKeywordsJson: stringifyArray(formData.forbiddenKeywords),
    sensitiveTopicWarningJson: stringifyArray(formData.sensitiveTopicWarnings),

    // Optional logging toggles with defaults
    logAllFlaggedContent: formData.logAllFlaggedContent ?? true,
    notifyAdminOnViolation: formData.notifyAdminOnViolation ?? true,
  };
};

export const getSafetyGuardrails = async (): Promise<SafetyGuardrails> => {
  const response = await api.get<SafetyGuardrails>(ENDPOINTS.SAFETY_GUARDRAILS);
  return response.data;
};

export const saveSafetyGuardrails = async (
  data: SafetyGuardrailsFormData
): Promise<{ id: number; isSuccess: boolean; message: string }> => {
  const apiData = transformToApiData(data);
  const response = await api.post<{
    id: number;
    data: null;
    isSuccess: boolean;
    message: string;
  }>(ENDPOINTS.SAFETY_GUARDRAILS, apiData);
  return response.data;
};

export const deleteSafetyGuardrails = async (
  id: number
): Promise<{ success: boolean }> => {
  await api.delete(ENDPOINTS.SAFETY_GUARDRAILS_BY_ID(id));
  return { success: true };
};
