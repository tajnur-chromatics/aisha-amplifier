"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { PostPlanningItem } from "../types";

export const usePostPlanning = () => {
  const query = useQuery<PostPlanningItem[]>({
    queryKey: ["postPlanning"],
    queryFn: async () => {
      const response = await api.get<PostPlanningItem[]>("/PostPlanning");
      return response.data;
    },
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
