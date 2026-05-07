import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getCustomImageGenerators,
  getCustomImageGeneratorById,
  createCustomImageGenerator,
  updateCustomImageGenerator,
  deleteCustomImageGenerator,
  getConnectedPages,
  publishImagePost,
} from "../services/custom-image-generator.service";
import { getInstagramDirectAccounts } from "@/features/social-connections/instagram/services/instagram-accounts.service";
import { mapInstagramDirectToConnectedPage } from "@/features/social-connections/facebook/types";
import type {
  GetCustomImageGeneratorsParams,
  CreateCustomImageGeneratorRequest,
  UpdateCustomImageGeneratorRequest,
  PublishImagePostRequest,
} from "../types";

const QUERY_KEY = "customImageGenerators";

// Query hook for fetching all custom image generators
export const useCustomImageGenerators = (
  params?: GetCustomImageGeneratorsParams
) => {
  return useQuery({
    queryKey: [QUERY_KEY, params],
    queryFn: () => getCustomImageGenerators(params),
  });
};

// Query hook for fetching a single custom image generator by ID
export const useCustomImageGeneratorById = (id: number) => {
  return useQuery({
    queryKey: [QUERY_KEY, id],
    queryFn: () => getCustomImageGeneratorById(id),
    enabled: !!id && id > 0,
  });
};

// Mutation hook for creating a custom image generator
export const useCreateCustomImageGenerator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateCustomImageGeneratorRequest) =>
      createCustomImageGenerator(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Image configuration created successfully");
      } else {
        toast.error(data.message || "Failed to create image configuration");
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to create image configuration";

      // Handle validation errors
      if (error?.response?.data?.errors) {
        const errors = error.response.data.errors;
        const errorFields = Object.keys(errors);
        toast.error(`Validation failed: ${errorFields.join(", ")}`);
      } else {
        toast.error(errorMessage);
      }
    },
  });
};

// Mutation hook for updating a custom image generator
export const useUpdateCustomImageGenerator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCustomImageGeneratorRequest) =>
      updateCustomImageGenerator(request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY, variables.customImageGeneratorId],
      });
      toast.success("Image configuration updated successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to update image configuration";
      toast.error(errorMessage);
    },
  });
};

// Mutation hook for deleting a custom image generator
export const useDeleteCustomImageGenerator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteCustomImageGenerator(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Image configuration deleted successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to delete image configuration";
      toast.error(errorMessage);
    },
  });
};

/**
 * Hook to fetch connected pages (Facebook + Instagram Direct)
 */
export const useConnectedPages = () => {
  return useQuery({
    queryKey: ["connected-pages"],
    queryFn: async () => {
      const [fbPages, igAccounts] = await Promise.all([
        getConnectedPages().catch(() => []),
        getInstagramDirectAccounts().catch(() => []),
      ]);
      return [...fbPages, ...igAccounts.map(mapInstagramDirectToConnectedPage)];
    },
  });
};

/**
 * Hook to publish image post
 */
export const usePublishImagePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: PublishImagePostRequest) => publishImagePost(request),
    onSuccess: (data, variables) => {
      if (data.isSuccess) {
        toast.success(data.message || "Images published successfully!");
        // Invalidate publish logs cache to update UI
        queryClient.invalidateQueries({
          queryKey: ["publishedPostLogs", variables.customImageGeneratorId, "Image"],
        });
      } else {
        toast.error(data.message || "Failed to publish images");
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to publish images";
      toast.error(errorMessage);

      // Show validation errors if present
      if (error?.response?.data?.errors) {
        const errors = error.response.data.errors;
        Object.entries(errors).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            messages.forEach((msg) => toast.error(`${field}: ${msg}`));
          }
        });
      }
    },
  });
};
