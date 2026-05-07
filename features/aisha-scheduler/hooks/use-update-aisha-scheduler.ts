"use client";

import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateAishaScheduler } from "../services/aisha-scheduler.service";
import type { UpdateAishaSchedulerRequest, AishaScheduler, PaginationHeader } from "../types";

type SchedulerPage = { data: AishaScheduler[]; pagination: PaginationHeader };

export const useUpdateAishaScheduler = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (request: UpdateAishaSchedulerRequest) =>
      updateAishaScheduler(request),

    onMutate: async (request) => {
      // Cancel any outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: ["aisha-schedulers"] });

      // Snapshot all matching infinite query caches for rollback
      const previousCaches = queryClient.getQueriesData<
        InfiniteData<SchedulerPage>
      >({ queryKey: ["aisha-schedulers", "all-pages"] });

      // Optimistically update every matching infinite query cache
      queryClient.setQueriesData<InfiniteData<SchedulerPage>>(
        { queryKey: ["aisha-schedulers", "all-pages"] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data.map((schedule) =>
                schedule.bentoSchedulerId === request.bentoSchedulerId
                  ? { ...schedule, whenToPublish: request.whenToPublish }
                  : schedule,
              ),
            })),
          };
        },
      );

      return { previousCaches };
    },

    onError: (error: any, _request, context) => {
      // Rollback to previous cache state
      if (context?.previousCaches) {
        for (const [queryKey, data] of context.previousCaches) {
          queryClient.setQueryData(queryKey, data);
        }
      }

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update schedule";
      toast.error(errorMessage);
    },

    onSuccess: () => {
      toast.success("Schedule updated successfully");
    },

    onSettled: () => {
      // Refetch to ensure server state is in sync
      queryClient.invalidateQueries({ queryKey: ["aisha-schedulers"] });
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
