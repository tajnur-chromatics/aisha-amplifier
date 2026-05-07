import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getCustomPostGenerators,
  getCustomPostGeneratorById,
  createCustomPostGenerator,
  updateCustomPostGenerator,
  deleteCustomPostGenerator,
  toggleFavorite,
  getConnectedPages,
  publishCustomPost,
} from "../services/custom-post-generator.service";
import { getInstagramDirectAccounts } from "@/features/social-connections/instagram/services/instagram-accounts.service";
import { mapInstagramDirectToConnectedPage } from "@/features/social-connections/facebook/types";
import type {
  CreateCustomPostGeneratorRequest,
  UpdateCustomPostGeneratorRequest,
  GetCustomPostGeneratorsParams,
  PublishPostRequest,
} from "../types";

const QUERY_KEY = "custom-post-generator";

/**
 * Hook to fetch all custom post generators with pagination
 */
export const useCustomPostGenerators = (params?: GetCustomPostGeneratorsParams) => {
  return useQuery({
    queryKey: [QUERY_KEY, params],
    queryFn: () => getCustomPostGenerators(params),
  });
};

/**
 * Hook to fetch custom post generator by ID
 */
export const useCustomPostGeneratorById = (id: number) => {
  return useQuery({
    queryKey: [QUERY_KEY, id],
    queryFn: () => getCustomPostGeneratorById(id),
    enabled: !!id,
  });
};

/**
 * Hook to create new custom post generator
 */
export const useCreateCustomPostGenerator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateCustomPostGeneratorRequest) =>
      createCustomPostGenerator(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Post configuration created successfully");
      } else {
        toast.error(data.message || "Failed to create post configuration");
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create post configuration";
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

/**
 * Hook to update existing custom post generator
 */
export const useUpdateCustomPostGenerator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCustomPostGeneratorRequest) =>
      updateCustomPostGenerator(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Post configuration updated successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update post configuration";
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

/**
 * Hook to delete custom post generator
 */
export const useDeleteCustomPostGenerator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteCustomPostGenerator(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Post configuration deleted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete post configuration"
      );
    },
  });
};

/**
 * Hook to toggle favorite status
 */
export const useToggleFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isFavorite }: { id: number; isFavorite: boolean }) =>
      toggleFavorite(id, isFavorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Favorite status updated");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update favorite status"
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
 * Hook to publish custom post
 */
export const usePublishCustomPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: PublishPostRequest) => publishCustomPost(request),
    onSuccess: (data, variables) => {
      if (data.isSuccess) {
        toast.success(data.message || "Post published successfully!");
        // Invalidate publish logs cache to update UI
        queryClient.invalidateQueries({
          queryKey: ["publishedPostLogs", variables.customPostGeneratorId, "Post"],
        });
      } else {
        toast.error(data.message || "Failed to publish post");
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to publish post";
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
