"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  toggleAutoGenerateComment,
  toggleAutoGeneratePost,
  toggleConnectedPage,
  toggleConnectedSocial,
} from "@/features/social-connections/facebook/services/social-media-toggle.service";

/**
 * Hook to toggle auto-generate post setting for a specific page
 */
export const useToggleAutoGeneratePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pageId: string) => toggleAutoGeneratePost(pageId),
    onSuccess: (_, pageId) => {
      // Invalidate relevant queries to refetch updated data
      queryClient.invalidateQueries({
        queryKey: ["facebook-connection-status"],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-connected-pages"],
      });
      queryClient.invalidateQueries({ queryKey: ["page-token-status", pageId] });
    },
  });
};

/**
 * Hook to toggle auto-generate comment setting for a specific page
 */
export const useToggleAutoGenerateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pageId: string) => toggleAutoGenerateComment(pageId),
    onSuccess: (_, pageId) => {
      // Invalidate relevant queries to refetch updated data
      queryClient.invalidateQueries({
        queryKey: ["facebook-connection-status"],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-connected-pages"],
      });
      queryClient.invalidateQueries({ queryKey: ["page-token-status", pageId] });
    },
  });
};

/**
 * Hook to toggle connected page status
 */
export const useToggleConnectedPage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pageId: string) => toggleConnectedPage(pageId),
    onSuccess: () => {
      // Invalidate relevant queries to refetch updated data
      queryClient.invalidateQueries({
        queryKey: ["facebook-connected-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-all-connected-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-all-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-connection-status"],
      });
    },
  });
};

/**
 * Hook to toggle connected social media status (connect/disconnect account)
 */
export const useToggleConnectedSocial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userSocialTokenId: number) =>
      toggleConnectedSocial(userSocialTokenId),
    onSuccess: () => {
      // Invalidate relevant queries to refetch updated data
      queryClient.invalidateQueries({
        queryKey: ["facebook-user-social-tokens"],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-connection-status"],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-connected-pages"],
      });
    },
  });
};
