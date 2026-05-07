import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getAudienceDefinitions,
  getAudienceDefinitionById,
  getAudienceDefinitionByPageToken,
  createAudienceDefinition,
  updateAudienceDefinition,
  deleteAudienceDefinition,
  generatePersonaDescription,
} from "../services/audience-definition.service";
import type {
  CreateAudienceDefinitionRequest,
  UpdateAudienceDefinitionRequest,
} from "../types";

const QUERY_KEY = "audience-definitions";

/**
 * Hook to fetch all audience definitions
 */
export const useAudienceDefinitions = () => {
  return useQuery({
    queryKey: [QUERY_KEY],
    queryFn: getAudienceDefinitions,
  });
};

/**
 * Hook to fetch audience definition by ID
 */
export const useAudienceDefinitionById = (audienceDefinitionId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY, audienceDefinitionId],
    queryFn: () => getAudienceDefinitionById(audienceDefinitionId),
    enabled: !!audienceDefinitionId,
  });
};

/**
 * Hook to fetch audience definition by user page token ID
 */
export const useAudienceDefinitionByPageToken = (userPageTokenId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY, "page", userPageTokenId],
    queryFn: () => getAudienceDefinitionByPageToken(userPageTokenId),
    enabled: !!userPageTokenId,
  });
};

/**
 * Hook to create a new audience definition
 */
export const useCreateAudienceDefinition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateAudienceDefinitionRequest) =>
      createAudienceDefinition(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Audience definition created successfully");
      } else {
        toast.error(data.message || "Failed to create audience definition");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to create audience definition"
      );
    },
  });
};

/**
 * Hook to update an existing audience definition
 */
export const useUpdateAudienceDefinition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateAudienceDefinitionRequest) =>
      updateAudienceDefinition(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Audience definition updated successfully");
      } else {
        toast.error(data.message || "Failed to update audience definition");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update audience definition"
      );
    },
  });
};

/**
 * Hook to delete an audience definition
 */
export const useDeleteAudienceDefinition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (audienceDefinitionId: number) =>
      deleteAudienceDefinition(audienceDefinitionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Audience definition deleted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete audience definition"
      );
    },
  });
};

/**
 * Hook to generate AI persona description
 */
export const useGeneratePersonaDescription = () => {
  return useMutation({
    mutationFn: (request: Partial<CreateAudienceDefinitionRequest>) =>
      generatePersonaDescription(request),
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to generate persona description"
      );
    },
  });
};
