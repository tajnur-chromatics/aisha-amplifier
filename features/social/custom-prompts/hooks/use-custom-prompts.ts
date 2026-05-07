import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getCustomPrompts,
  getCustomPromptsById,
  getCustomPromptsByPageToken,
  createCustomPrompts,
  updateCustomPrompts,
  deleteCustomPrompts,
  testPromptTemplate,
  generateBrandVoiceDescription,
} from "../services/custom-prompts.service";
import type {
  CreateCustomPromptsRequest,
  UpdateCustomPromptsRequest,
} from "../types";

const QUERY_KEY = "custom-prompts";

/**
 * Hook to fetch all custom prompts
 */
export const useCustomPromptsList = () => {
  return useQuery({
    queryKey: [QUERY_KEY],
    queryFn: getCustomPrompts,
  });
};

/**
 * Hook to fetch custom prompts by ID
 */
export const useCustomPromptsById = (customPromptsId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY, customPromptsId],
    queryFn: () => getCustomPromptsById(customPromptsId),
    enabled: !!customPromptsId,
  });
};

/**
 * Hook to fetch custom prompts by user page token ID
 */
export const useCustomPromptsByPageToken = (userPageTokenId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY, "page", userPageTokenId],
    queryFn: () => getCustomPromptsByPageToken(userPageTokenId),
    enabled: !!userPageTokenId,
  });
};

/**
 * Hook to create new custom prompts
 */
export const useCreateCustomPrompts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateCustomPromptsRequest) =>
      createCustomPrompts(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Custom prompts created successfully");
      } else {
        toast.error(data.message || "Failed to create custom prompts");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to create custom prompts"
      );
    },
  });
};

/**
 * Hook to update existing custom prompts
 */
export const useUpdateCustomPrompts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCustomPromptsRequest) =>
      updateCustomPrompts(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Custom prompts updated successfully");
      } else {
        toast.error(data.message || "Failed to update custom prompts");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update custom prompts"
      );
    },
  });
};

/**
 * Hook to delete custom prompts
 */
export const useDeleteCustomPrompts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (customPromptsId: number) =>
      deleteCustomPrompts(customPromptsId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Custom prompts deleted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete custom prompts"
      );
    },
  });
};

/**
 * Hook to test a prompt template
 */
export const useTestPromptTemplate = () => {
  return useMutation({
    mutationFn: (request: { template: string; variables: Record<string, string> }) =>
      testPromptTemplate(request),
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to test prompt template"
      );
    },
  });
};

/**
 * Hook to generate brand voice description using AI
 */
export const useGenerateBrandVoiceDescription = () => {
  return useMutation({
    mutationFn: (request: {
      brandPersonalities: string[];
      communicationStyle: {
        formalityLevel: number;
        technicalLevel: number;
        narrativeLevel: number;
      };
      wordsToUse: string[];
    }) => generateBrandVoiceDescription(request),
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to generate brand voice description"
      );
    },
  });
};
