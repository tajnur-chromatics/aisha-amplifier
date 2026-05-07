import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createSchedule,
  deleteSchedule,
  getSchedules,
  updateSchedule,
  updateCustomPostCaption,
  updateCustomImageCaption,
  updateCustomReelCaption,
} from "../services/scheduling.service";
import type {
  CreateScheduleRequest,
  GetSchedulesParams,
  ScheduleListItem,
  UpdateScheduleRequest,
  UpdateCustomPostCaptionRequest,
  UpdateCustomImageCaptionRequest,
  UpdateCustomReelCaptionRequest,
  PlatformSelection,
  PlatformScheduleResult,
  MultiPlatformScheduleResults,
  PostType,
} from "../types";

/**
 * Query key for scheduling-related queries
 */
const QUERY_KEY = "scheduling";

/**
 * Hook to fetch scheduled posts with optional filters
 * @param params - Optional query parameters
 * @param params.Platform - Filter by platform (facebook, instagram, tiktok)
 * @param params.IsPublished - Filter by publish status
 * @param params.userPageTokenId - Filter by specific page/account
 * @param params.WhenToPublishStart - Start of date range filter (ISO string)
 * @param params.WhenToPublishEnd - End of date range filter (ISO string)
 * @returns React Query result with scheduled posts data
 *
 * @example
 * // Fetch all Instagram posts that haven't been published
 * const { data, isLoading } = useSchedules({
 *   Platform: "instagram",
 *   IsPublished: false
 * });
 *
 * @example
 * // Fetch posts for a specific day (calendar day view)
 * const { data } = useSchedules({
 *   WhenToPublishStart: "2025-12-08T00:00:00Z",
 *   WhenToPublishEnd: "2025-12-08T23:59:59Z"
 * });
 *
 * @example
 * // Fetch posts for a week (calendar week view) with platform filter
 * const { data } = useSchedules({
 *   Platform: "facebook",
 *   userPageTokenId: 10,
 *   WhenToPublishStart: "2025-12-08T00:00:00Z",
 *   WhenToPublishEnd: "2025-12-14T23:59:59Z"
 * });
 *
 * @example
 * // Fetch posts for a month (calendar month view)
 * const { data } = useSchedules({
 *   WhenToPublishStart: "2025-12-01T00:00:00Z",
 *   WhenToPublishEnd: "2025-12-31T23:59:59Z"
 * });
 */
export const useSchedules = (params?: GetSchedulesParams) => {
  return useQuery({
    queryKey: [QUERY_KEY, params],
    queryFn: () => getSchedules(params),
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // No garbage collection cache
    refetchOnMount: 'always',
  });
};

/**
 * Hook to create a new scheduled post
 * @returns Mutation hook with create function
 *
 * @example
 * const createMutation = useCreateSchedule();
 *
 * const handleSchedule = async (data) => {
 *   await createMutation.mutateAsync({
 *     whenToPublish: "2025-11-17T15:47:12.352Z",
 *     platformToPublish: "instagram",
 *     typeOfPost: "Image",
 *     customImageGeneratorId: 121,
 *     userPageTokenId: 10
 *   });
 * };
 */
export const useCreateSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateScheduleRequest) => createSchedule(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Post scheduled successfully");
      } else {
        toast.error(data.message || "Failed to schedule post");
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to schedule post";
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
 * Hook to schedule a post to multiple platforms sequentially
 * @returns Mutation hook with scheduleMultiple function
 *
 * @example
 * const multiSchedule = useMultiPlatformSchedule();
 *
 * const platforms: PlatformSelection[] = [
 *   { platform: "instagram", userPageTokenId: 10 },
 *   { platform: "facebook", userPageTokenId: 10 },
 *   { platform: "tiktok", userTikTokTokenId: 5 }
 * ];
 *
 * const result = await multiSchedule.scheduleMultiple({
 *   platforms,
 *   whenToPublish: "2025-12-10T15:30:00Z",
 *   typeOfPost: "Image",
 *   customImageGeneratorId: 123,
 *   onProgress: (platform, index, total) => {
 *     console.log(`Scheduling to ${platform}... (${index}/${total})`);
 *   }
 * });
 */
export const useMultiPlatformSchedule = () => {
  const queryClient = useQueryClient();
  const createMutation = useCreateSchedule();

  interface ScheduleMultipleParams {
    platforms: PlatformSelection[];
    whenToPublish: string;
    typeOfPost: PostType;
    customImageGeneratorId?: number;
    customPostGeneratorId?: number;
    customReelGeneratorId?: number;
    onProgress?: (platform: string, current: number, total: number) => void;
    getAccountName?: (selection: PlatformSelection) => string;
  }

  const scheduleMultiple = async ({
    platforms,
    whenToPublish,
    typeOfPost,
    customImageGeneratorId,
    customPostGeneratorId,
    customReelGeneratorId,
    onProgress,
    getAccountName,
  }: ScheduleMultipleParams): Promise<MultiPlatformScheduleResults> => {
    const results: PlatformScheduleResult[] = [];
    let successCount = 0;
    let failureCount = 0;

    for (let i = 0; i < platforms.length; i++) {
      const selection = platforms[i];
      const { platform, userPageTokenId, userTikTokTokenId } = selection;

      // Call progress callback
      if (onProgress) {
        onProgress(platform, i + 1, platforms.length);
      }

      try {
        const request: CreateScheduleRequest = {
          whenToPublish,
          platformToPublish: platform,
          typeOfPost,
          ...(customImageGeneratorId && { customImageGeneratorId }),
          ...(customPostGeneratorId && { customPostGeneratorId }),
          ...(customReelGeneratorId && { customReelGeneratorId }),
          ...(platform === "tiktok"
            ? { userTikTokTokenId }
            : userPageTokenId && { userPageTokenId }),
        };

        const response = await createSchedule(request);

        if (response.isSuccess) {
          successCount++;
          results.push({
            platform,
            accountName: getAccountName ? getAccountName(selection) : platform,
            success: true,
            scheduleId: response.id,
          });
        } else {
          failureCount++;
          results.push({
            platform,
            accountName: getAccountName ? getAccountName(selection) : platform,
            success: false,
            error: response.message || "Failed to schedule post",
          });
        }
      } catch (error: any) {
        failureCount++;
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to schedule post";
        results.push({
          platform,
          accountName: getAccountName ? getAccountName(selection) : platform,
          success: false,
          error: errorMessage,
        });
      }
    }

    // Invalidate queries after all operations complete
    queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });

    return {
      results,
      successCount,
      failureCount,
      allSucceeded: failureCount === 0,
    };
  };

  return {
    scheduleMultiple,
    isPending: createMutation.isPending,
  };
};

/**
 * Hook to update an existing scheduled post
 * @returns Mutation hook with update function
 *
 * @example
 * const updateMutation = useUpdateSchedule();
 *
 * const handleUpdate = async (schedule) => {
 *   await updateMutation.mutateAsync({
 *     customGeneratorPublishSchedulerId: 8,
 *     whenToPublish: "2025-11-18T15:47:12.352Z",
 *     platformToPublish: "instagram",
 *     typeOfPost: "Image",
 *     customImageGeneratorId: 121,
 *     customPostGeneratorId: 0,
 *     customReelGeneratorId: 0,
 *     userPageTokenId: 10,
 *     userTikTokTokenId: 0,
 *     isPublished: false,
 *     publishedOn: null,
 *     appUserId: 0
 *   });
 * };
 */
export const useUpdateSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateScheduleRequest) => updateSchedule(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Scheduled post updated successfully");
      } else {
        toast.error(data.message || "Failed to update scheduled post");
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update scheduled post";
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
 * Hook to reschedule a post with optimistic updates
 * The UI updates immediately and reverts if the API call fails
 *
 * @example
 * const rescheduleMutation = useOptimisticReschedule();
 *
 * const handleReschedule = (postId, newWhenToPublish) => {
 *   rescheduleMutation.mutate({
 *     request: { ...updateRequest },
 *     optimisticWhenToPublish: newWhenToPublish
 *   });
 * };
 */
export const useOptimisticReschedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      request,
    }: {
      request: UpdateScheduleRequest;
      optimisticWhenToPublish: string;
    }) => updateSchedule(request),

    onMutate: async ({ request, optimisticWhenToPublish }) => {
      // Cancel any outgoing refetches to avoid overwriting optimistic update
      await queryClient.cancelQueries({ queryKey: [QUERY_KEY] });

      // Snapshot the previous data for all scheduling queries
      const previousQueries = queryClient.getQueriesData<ScheduleListItem[]>({
        queryKey: [QUERY_KEY],
      });

      // Optimistically update all matching queries
      queryClient.setQueriesData<ScheduleListItem[]>(
        { queryKey: [QUERY_KEY] },
        (old) => {
          if (!old) return old;
          return old.map((schedule) =>
            schedule.customGeneratorPublishSchedulerId ===
            request.customGeneratorPublishSchedulerId
              ? { ...schedule, whenToPublish: optimisticWhenToPublish }
              : schedule
          );
        }
      );

      // Return context with previous data for rollback
      return { previousQueries };
    },

    onError: (error: any, _variables, context) => {
      // Rollback to previous data on error
      if (context?.previousQueries) {
        context.previousQueries.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }

      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to reschedule post";
      toast.error(errorMessage);
    },

    onSuccess: (data) => {
      if (!data.isSuccess) {
        // API returned failure, invalidate to get correct data
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.error(data.message || "Failed to reschedule post");
      } else {
        toast.success("Post rescheduled successfully");
      }
    },

    onSettled: () => {
      // Always refetch after error or success to ensure data consistency
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
};

/**
 * Hook to delete a scheduled post
 * @returns Mutation hook with delete function
 *
 * @example
 * const deleteMutation = useDeleteSchedule();
 *
 * const handleDelete = async (scheduleId) => {
 *   if (confirm("Are you sure you want to delete this scheduled post?")) {
 *     await deleteMutation.mutateAsync(scheduleId);
 *   }
 * };
 */
export const useDeleteSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteSchedule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Scheduled post deleted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete scheduled post"
      );
    },
  });
};

/**
 * Helper hook to get scheduled posts by platform
 * Convenience wrapper around useSchedules
 */
export const useSchedulesByPlatform = (
  platform: "instagram" | "facebook" | "tiktok",
  isPublished?: boolean
) => {
  return useSchedules({
    Platform: platform,
    IsPublished: isPublished,
  });
};

/**
 * Helper hook to get pending (unpublished) scheduled posts
 * Convenience wrapper around useSchedules
 */
export const usePendingSchedules = (platform?: "instagram" | "facebook" | "tiktok") => {
  return useSchedules({
    Platform: platform,
    IsPublished: false,
  });
};

/**
 * Helper hook to get published scheduled posts
 * Convenience wrapper around useSchedules
 */
export const usePublishedSchedules = (platform?: "instagram" | "facebook" | "tiktok") => {
  return useSchedules({
    Platform: platform,
    IsPublished: true,
  });
};

/**
 * Helper hook to get pending scheduled posts for a specific generator
 * @param generatorId - The ID of the generator
 * @param generatorType - The type of generator ("Image", "Reel", or "Post")
 * @param enabled - Whether the query should be enabled (default: true if generatorId exists)
 * @returns React Query result with scheduled posts data
 *
 * @example
 * const { data: scheduledPosts } = useScheduledPostsByGenerator(123, "Image");
 */
export const useScheduledPostsByGenerator = (
  generatorId: number | null,
  generatorType: "Image" | "Reel" | "Post" | null,
  enabled = true
) => {
  // Build params based on generator type
  const params: GetSchedulesParams | undefined =
    generatorId && generatorType
      ? {
          IsPublished: false,
          ...(generatorType === "Image" && { CustomImageGeneratorId: generatorId }),
          ...(generatorType === "Reel" && { CustomReelGeneratorId: generatorId }),
          ...(generatorType === "Post" && { CustomPostGeneratorId: generatorId }),
        }
      : undefined;

  return useQuery({
    queryKey: [QUERY_KEY, "byGenerator", generatorId, generatorType],
    queryFn: () => getSchedules(params),
    enabled: enabled && !!generatorId && !!generatorType,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

/**
 * Hook to update custom post generator caption
 * @returns Mutation hook with update function
 *
 * @example
 * const updateCaptionMutation = useUpdateCustomPostCaption();
 *
 * const handleUpdate = async () => {
 *   await updateCaptionMutation.mutateAsync({
 *     customPostGeneratorId: 56,
 *     generatedContent: "Updated caption text"
 *   });
 * };
 */
export const useUpdateCustomPostCaption = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCustomPostCaptionRequest) =>
      updateCustomPostCaption(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Caption updated successfully");
      } else {
        toast.error(data.message || "Failed to update caption");
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update caption";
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
 * Hook to update custom image generator caption
 * @returns Mutation hook with update function
 *
 * @example
 * const updateCaptionMutation = useUpdateCustomImageCaption();
 *
 * const handleUpdate = async () => {
 *   await updateCaptionMutation.mutateAsync({
 *     customImageGeneratorId: 121,
 *     generatedContent: "Updated caption text"
 *   });
 * };
 */
export const useUpdateCustomImageCaption = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCustomImageCaptionRequest) =>
      updateCustomImageCaption(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Caption updated successfully");
      } else {
        toast.error(data.message || "Failed to update caption");
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update caption";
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
 * Hook to update custom reel generator caption
 * @returns Mutation hook with update function
 *
 * @example
 * const updateCaptionMutation = useUpdateCustomReelCaption();
 *
 * const handleUpdate = async () => {
 *   await updateCaptionMutation.mutateAsync({
 *     customReelGeneratorId: 89,
 *     generatedContent: "Updated caption text"
 *   });
 * };
 */
export const useUpdateCustomReelCaption = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCustomReelCaptionRequest) =>
      updateCustomReelCaption(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
        toast.success(data.message || "Caption updated successfully");
      } else {
        toast.error(data.message || "Failed to update caption");
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update caption";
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
