"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createClip, deleteClip, getClip, getClips, updateClip } from "@/services/clip.service";
import type { ClipFilters, CreateClipDto, UpdateClipDto } from "@/types/clip";

export const useClips = (filters: ClipFilters = {}) => {
  const query = useQuery({
    queryKey: ["clips", filters],
    queryFn: () => getClips(filters),
    placeholderData: (prev) => prev,
    // Drop pages outside the viewing window quickly; we only keep current
    // page in cache. Other pages re-fetch when the user goes back to them.
    gcTime: 30_000,
    staleTime: 30_000,
  });

  return {
    data: query.data?.data ?? [],
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isPlaceholderData: query.isPlaceholderData,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useClip = (id: number | undefined) => {
  const query = useQuery({
    queryKey: ["clip", id],
    queryFn: () => getClip(id!),
    enabled: !!id,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
};

export const useCreateClip = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateClipDto) => createClip(data),
    onSuccess: () => {
      toast.success("Clip created");
      qc.invalidateQueries({ queryKey: ["clips"] });
    },
    onError: () => toast.error("Failed to create clip"),
  });
};

export const useUpdateClip = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateClipDto) => updateClip(data),
    onSuccess: (_d, variables) => {
      toast.success("Clip updated");
      qc.invalidateQueries({ queryKey: ["clip", variables.clipId] });
      qc.invalidateQueries({ queryKey: ["clips"] });
    },
    onError: () => toast.error("Failed to update clip"),
  });
};

export const useDeleteClip = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteClip(id),
    onSuccess: () => {
      toast.success("Clip deleted");
      qc.invalidateQueries({ queryKey: ["clips"] });
    },
    onError: () => toast.error("Failed to delete clip"),
  });
};
