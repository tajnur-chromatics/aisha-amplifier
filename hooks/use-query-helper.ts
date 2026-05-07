"use client";

import {
  useQuery,
  useMutation,
  QueryKey,
  UseQueryOptions,
  UseMutationOptions,
} from "@tanstack/react-query";
import { AxiosError, AxiosResponse } from "axios";
import { api } from "@/services/api";
import { queryClient } from "@/utils/react-query";

// Generic fetch function
export const fetchData = async <T>(url: string): Promise<T> => {
  const response = await api.get<T>(url);
  return response.data;
};

// Custom hook for queries
export function useCustomQuery<T>(
  queryKey: QueryKey,
  url: string,
  options?: UseQueryOptions<T, AxiosError>
) {
  return useQuery<T, AxiosError>({
    queryKey,
    queryFn: () => fetchData<T>(url),
    ...options,
  });
}

// Create, update and delete mutations
export function useCreateMutation<T, S>(
  url: string,
  queryKey: QueryKey,
  options?: UseMutationOptions<AxiosResponse<T>, AxiosError, S>
) {
  return useMutation<AxiosResponse<T>, AxiosError, S>({
    mutationFn: (data) => api.post(url, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
    ...options,
  });
}

export function useUpdateMutation<T, S>(
  url: string,
  queryKey: QueryKey,
  options?: UseMutationOptions<AxiosResponse<T>, AxiosError, S>
) {
  return useMutation<AxiosResponse<T>, AxiosError, S>({
    mutationFn: (data) => api.put(url, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
    ...options,
  });
}

export function useDeleteMutation<T>(
  queryKey: QueryKey,
  options?: UseMutationOptions<AxiosResponse<T>, AxiosError, string>
) {
  return useMutation<AxiosResponse<T>, AxiosError, string>({
    mutationFn: (id) => api.delete(`${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
    ...options,
  });
}
