/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/services/api";

export const useClearNotification = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await api.put(`/Notification/ClearNotification`, null, {
        params: { id },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notification"] });
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || "Failed to mark notification as read. Please try again.";
      console.log(errorMessage);
    },
  });

  return {
    clearNotification: (id: number) => mutation.mutate(id),
    isClearing: mutation.isPending,
    error: mutation.error,
  };
};

export const useClearAllNotifications = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.put("/Notification/ClearAllNotification");
      return response.data;
    },
    onSuccess: () => {
      toast.success("All notifications marked as read");
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-infinite"] });
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || "Failed to clear all notifications. Please try again.";
      console.log(errorMessage);
    },
  });

  return {
    clearAllNotifications: () => mutation.mutate(),
    isClearing: mutation.isPending,
    error: mutation.error,
  };
};

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await api.delete(`/Notification/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notification"] });
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || "Failed to delete notification. Please try again.";
      console.log(errorMessage);
    },
  });

  return {
    deleteNotification: (id: number) => mutation.mutateAsync(id),
    isDeleting: mutation.isPending,
    error: mutation.error,
  };
};

export const useDeleteAllNotifications = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.delete("/Notification/all");
      return response.data;
    },
    onSuccess: () => {
      toast.success("All notifications deleted");
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || "Failed to delete all notifications. Please try again.";
      console.log(errorMessage);
    },
  });

  return {
    deleteAllNotifications: () => mutation.mutateAsync(),
    isDeleting: mutation.isPending,
    error: mutation.error,
  };
};
