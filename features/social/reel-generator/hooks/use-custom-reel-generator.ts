import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getCustomReelGenerators,
  getCustomReelGeneratorById,
  createCustomReelGenerator,
  updateCustomReelGenerator,
  deleteCustomReelGenerator,
  getConnectedPages,
  publishReelPost,
} from "../services/custom-reel-generator.service";
import { getInstagramDirectAccounts } from "@/features/social-connections/instagram/services/instagram-accounts.service";
import { mapInstagramDirectToConnectedPage } from "@/features/social-connections/facebook/types";
import type {
  GetCustomReelGeneratorsParams,
  CreateCustomReelGeneratorRequest,
  UpdateCustomReelGeneratorRequest,
  PublishReelPostRequest,
} from "../types";

const QUERY_KEY = "customReelGenerators";

// Type for API error responses
interface ApiError {
  response?: {
    data?: {
      message?: string;
      errors?: Record<string, string[]>;
    };
  };
  message?: string;
}

export const useCustomReelGenerators = (
  params?: GetCustomReelGeneratorsParams
) => {
  return useQuery({
    queryKey: [QUERY_KEY, params],
    queryFn: () => getCustomReelGenerators(params),
  });
};

export const useCustomReelGeneratorById = (id: number, enabled = true) => {
  return useQuery({
    queryKey: [QUERY_KEY, id],
    queryFn: () => getCustomReelGeneratorById(id),
    enabled: enabled && id > 0,
  });
};

export const useCreateCustomReelGenerator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateCustomReelGeneratorRequest) =>
      createCustomReelGenerator(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Reel configuration created successfully");
      } else {
        toast.error(data.message || "Failed to create reel configuration");
      }
    },
    onError: (error: ApiError) => {
      if (error?.response?.data?.errors) {
        const errors = error.response.data.errors;
        const errorFields = Object.keys(errors);
        toast.error(`Validation failed: ${errorFields.join(", ")}`);
      } else {
        toast.error(
          error?.response?.data?.message || "Failed to create reel configuration"
        );
      }
    },
  });
};

export const useUpdateCustomReelGenerator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCustomReelGeneratorRequest) =>
      updateCustomReelGenerator(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Reel configuration updated successfully");
    },
    onError: (error: ApiError) => {
      if (error?.response?.data?.errors) {
        const errors = error.response.data.errors;
        const errorFields = Object.keys(errors);
        toast.error(`Validation failed: ${errorFields.join(", ")}`);
      } else {
        toast.error(
          error?.response?.data?.message || "Failed to update reel configuration"
        );
      }
    },
  });
};

export const useDeleteCustomReelGenerator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteCustomReelGenerator(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Reel configuration deleted successfully");
    },
    onError: (error: ApiError) => {
      toast.error(
        error?.response?.data?.message || "Failed to delete reel configuration"
      );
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
 * Hook to publish reel post
 * Note: Success toast is handled by the calling component for platform-specific messaging
 */
export const usePublishReelPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: PublishReelPostRequest) => publishReelPost(request),
    onSuccess: (data, variables) => {
      // Check if backend indicates failure despite 200 status
      if (data.isSuccess === false) {
        toast.error(data.message || "Failed to publish reel");
      } else {
        // Invalidate publish logs cache to update UI
        queryClient.invalidateQueries({
          queryKey: ["publishedPostLogs", variables.customReelGeneratorId, "Reel"],
        });
      }
      // Success toast handled by component for platform-specific messaging
    },
    onError: (error: ApiError) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to publish reel";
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
