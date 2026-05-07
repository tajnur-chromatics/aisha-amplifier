import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getCustomizationPreference,
  saveCustomizationPreference,
  deleteCustomizationPreference,
} from "../services/customization-preference.service";
import type { CreateCustomizationPreferenceRequest } from "../types";

const QUERY_KEY = "customization-preference";

/**
 * Hook to fetch customization preference
 * Returns null if no preference exists yet
 */
export const useCustomizationPreference = () => {
  return useQuery({
    queryKey: [QUERY_KEY],
    queryFn: () => getCustomizationPreference(),
  });
};

/**
 * Hook to save (create or update) customization preference
 * UPSERT operation handled by backend
 */
export const useSaveCustomizationPreference = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateCustomizationPreferenceRequest) =>
      saveCustomizationPreference(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Customization preference saved successfully");
      }
    },
    // Error handling removed - errors will be displayed in the form
  });
};

/**
 * Hook to delete customization preference
 */
export const useDeleteCustomizationPreference = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (customizationPreferenceId: number) =>
      deleteCustomizationPreference(customizationPreferenceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Customization preference deleted successfully");
    },
    onError: (error: unknown) => {
      const errorMessage =
        error && typeof error === "object" && "response" in error
          ? ((error as { response?: { data?: string } }).response?.data ?? "Failed to delete customization preference")
          : "Failed to delete customization preference";
      toast.error(errorMessage);
    },
  });
};
