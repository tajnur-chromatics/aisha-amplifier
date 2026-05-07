"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteInstagramPost } from "../services/collected-posts.service";

export const useDeleteInstagramPost = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (instagramPostDataId: number) =>
      deleteInstagramPost(instagramPostDataId),
    onSuccess: (_, instagramPostDataId) => {
      // Invalidate and refetch all infinite queries
      // Matches: ["instagram-posts-infinite", userPageTokenId] for any userPageTokenId
      queryClient.invalidateQueries({
        queryKey: ["instagram-posts-infinite"],
        exact: false,
      });
      
      // Invalidate and refetch all paginated queries
      // Matches: ["instagram-posts", params] for any params object
      queryClient.invalidateQueries({
        queryKey: ["instagram-posts"],
        exact: false,
      });
      
      // Remove comments cache for the deleted post
      // Exact match: ["instagram-comments", instagramPostDataId]
      queryClient.removeQueries({
        queryKey: ["instagram-comments", instagramPostDataId],
      });
      
      toast.success("Instagram post deleted successfully");
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
};