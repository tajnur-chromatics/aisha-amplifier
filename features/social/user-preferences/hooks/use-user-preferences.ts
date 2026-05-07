import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createUserPostPreference,
  deleteUserPostPreference,
  getUserPostPreferences,
  updateUserPostPreference,
} from "../services/user-preferences.service";

const USER_PREFERENCES_QUERY_KEY = "userPostPreferences";

export const useUserPostPreferences = () => {
  return useQuery({
    queryKey: [USER_PREFERENCES_QUERY_KEY],
    queryFn: getUserPostPreferences,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCreateUserPostPreference = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUserPostPreference,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [USER_PREFERENCES_QUERY_KEY] });
      toast.success(data.message || "Post preferences created successfully!");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to create post preferences"
      );
    },
  });
};

export const useUpdateUserPostPreference = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserPostPreference,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [USER_PREFERENCES_QUERY_KEY] });
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to update post preferences"
      );
    },
  });
};

export const useDeleteUserPostPreference = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUserPostPreference,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [USER_PREFERENCES_QUERY_KEY] });
      toast.success("Post preferences deleted successfully!");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to delete post preferences"
      );
    },
  });
};
