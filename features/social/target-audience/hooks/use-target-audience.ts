import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getTargetAudiences,
  getTargetAudienceById,
  createTargetAudience,
  updateTargetAudience,
  deleteTargetAudience,
} from "../services/target-audience.service";
import type {
  CreateTargetAudienceRequest,
  UpdateTargetAudienceRequest,
} from "../types";

const QUERY_KEY = "target-audiences";

/**
 * Hook to fetch all target audiences
 */
export const useTargetAudiences = (page: number = 1) => {
  return useQuery({
    queryKey: [QUERY_KEY, page],
    queryFn: () => getTargetAudiences(page),
  });
};

/**
 * Hook to fetch target audience by ID
 */
export const useTargetAudienceById = (targetAudienceId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY, targetAudienceId],
    queryFn: () => getTargetAudienceById(targetAudienceId),
    enabled: !!targetAudienceId,
  });
};

/**
 * Hook to create a new target audience
 */
export const useCreateTargetAudience = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateTargetAudienceRequest) =>
      createTargetAudience(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Target audience created successfully");
      }
    },
    // Error handling removed - errors will be displayed in the modal
  });
};

/**
 * Hook to update an existing target audience
 */
export const useUpdateTargetAudience = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateTargetAudienceRequest) =>
      updateTargetAudience(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Target audience updated successfully");
    },
    // Error handling removed - errors will be displayed in the modal
  });
};

/**
 * Hook to delete a target audience
 */
export const useDeleteTargetAudience = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (targetAudienceId: number) =>
      deleteTargetAudience(targetAudienceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Target audience deleted successfully");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data ||
        error?.message ||
        "Failed to delete target audience";
      toast.error(errorMessage);
    },
  });
};
