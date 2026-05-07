"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteFacebookPost } from "../services/collected-posts.service";

export const useDeleteFacebookPost = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (facebookPostDataId: number) =>
      deleteFacebookPost(facebookPostDataId),
    onSuccess: (_, facebookPostDataId) => {
      // Invalidate and refetch all infinite queries
      // Matches: ["facebook-posts-infinite", userPageTokenId] for any userPageTokenId
      queryClient.invalidateQueries({
        queryKey: ["facebook-posts-infinite"],
        exact: false,
      });
      
      // Invalidate and refetch all paginated queries
      // Matches: ["facebook-posts", params] for any params object
      queryClient.invalidateQueries({
        queryKey: ["facebook-posts"],
        exact: false,
      });
      
      // Remove comments cache for the deleted post
      // Exact match: ["facebook-comments", facebookPostDataId]
      queryClient.removeQueries({
        queryKey: ["facebook-comments", facebookPostDataId],
      });
      
      toast.success("Facebook post deleted successfully");
    },
    // onError: (error: any) => {
    //   const errorMessage =
    //     error.response?.data?.message ||
    //     error.message ||
    //     "Failed to delete Facebook post";
    //   toast.error(errorMessage);
    // },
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