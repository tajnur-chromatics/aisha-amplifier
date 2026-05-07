/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getGuardrailsSafety,
  getGuardrailsSafetyById,
  getGuardrailsSafetyByPageToken,
  createGuardrailsSafety,
  updateGuardrailsSafety,
  deleteGuardrailsSafety,
} from "../services/guardrails-safety.service";
import type {
  CreateGuardrailsSafetyRequest,
  UpdateGuardrailsSafetyRequest,
} from "../types";

const QUERY_KEY = "guardrails-safety";

/**
 * Hook to fetch all guardrails & safety configurations
 */
export const useGuardrailsSafetyList = () => {
  return useQuery({
    queryKey: [QUERY_KEY],
    queryFn: getGuardrailsSafety,
  });
};

/**
 * Hook to fetch guardrails & safety by ID
 */
export const useGuardrailsSafetyById = (guardrailsAndSafetyId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY, guardrailsAndSafetyId],
    queryFn: () => getGuardrailsSafetyById(guardrailsAndSafetyId),
    enabled: !!guardrailsAndSafetyId,
  });
};

/**
 * Hook to fetch guardrails & safety by user page token ID
 */
export const useGuardrailsSafetyByPageToken = (userPageTokenId: number) => {
  return useQuery({
    queryKey: [QUERY_KEY, "page", userPageTokenId],
    queryFn: () => getGuardrailsSafetyByPageToken(userPageTokenId),
    enabled: !!userPageTokenId,
  });
};

/**
 * Hook to create new guardrails & safety configuration
 */
export const useCreateGuardrailsSafety = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateGuardrailsSafetyRequest) =>
      createGuardrailsSafety(request),
    onSuccess: (data) => {
      // Handle 204 No Content response (empty data) as success
      if (!data || data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(
          data?.message || "Guardrails & Safety configured successfully"
        );
      } else {
        toast.error(data.message || "Failed to configure guardrails & safety");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to configure guardrails & safety"
      );
    },
  });
};

/**
 * Hook to update existing guardrails & safety configuration
 */
export const useUpdateGuardrailsSafety = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateGuardrailsSafetyRequest) =>
      updateGuardrailsSafety(request),
    onSuccess: (data) => {
      // Handle 204 No Content response (empty data) as success
      if (!data || data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(
          data?.message || "Guardrails & Safety updated successfully"
        );
      } else {
        toast.error(data.message || "Failed to update guardrails & safety");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update guardrails & safety"
      );
    },
  });
};

/**
 * Hook to delete guardrails & safety configuration
 */
export const useDeleteGuardrailsSafety = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (guardrailsAndSafetyId: number) =>
      deleteGuardrailsSafety(guardrailsAndSafetyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Guardrails & Safety deleted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete guardrails & safety"
      );
    },
  });
};
