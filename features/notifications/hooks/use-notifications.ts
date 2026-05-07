"use client";

import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import {
  NotificationParams,
  Notification,
  NotificationsResponse,
  PaginationMetadata
} from "@/features/notifications/types/notification-types";

export const useNotifications = (params?: NotificationParams) => {
  const query = useQuery<NotificationsResponse>({
    queryKey: ["notifications", params],
    queryFn: async () => {
      const response = await api.get<Notification[]>("/Notification", {
        params,
      });
      
      // Parse pagination from headers
      const paginationHeader = response.headers['pagination'];
      let pagination: PaginationMetadata = {
        currentPage: 1,
        itemsPerPage: 10,
        totalItems: response.data.length,
        totalPages: 1,
      };
      if (paginationHeader) {
        try {
          pagination = JSON.parse(paginationHeader);
        } catch (e) {
          console.error('Failed to parse pagination header:', e);
        }
      }
      
      return {
        data: response.data,
        pagination,
      };
    },
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });
  
  return {
    notifications: query.data?.data || [],
    pagination: query.data?.pagination,
    totalCount: query.data?.pagination?.totalItems || 0,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useNotificationById = (id: number) => {
  const query = useQuery<Notification>({
    queryKey: ["notification", id],
    queryFn: async () => {
      const response = await api.get<Notification>(`/Notification/${id}`);
      return response.data;
    },
    enabled: id > 0,
    staleTime: 30 * 1000,
  });

  return {
    notification: query.data,
    isLoading: query.isLoading,
    error: query.error,
  };
};

export const useInfiniteNotifications = (params?: Omit<NotificationParams, 'pageNumber'>) => {
  const pageSize = params?.pageSize || 10;

  const query = useInfiniteQuery({
    queryKey: ["notifications-infinite", params],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await api.get<Notification[]>("/Notification", {
        params: {
          ...params,
          pageNumber: pageParam,
          pageSize,
        },
      });

      const paginationHeader = response.headers['pagination'];
      let pagination: PaginationMetadata = {
        currentPage: pageParam,
        itemsPerPage: pageSize,
        totalItems: response.data.length,
        totalPages: 1,
      };
      if (paginationHeader) {
        try {
          pagination = JSON.parse(paginationHeader);
        } catch (e) {
          console.error('Failed to parse pagination header:', e);
        }
      }

      return {
        data: response.data,
        pagination,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  const allNotifications = query.data?.pages.flatMap((page) => page.data) || [];
  const lastPage = query.data?.pages[query.data.pages.length - 1];

  return {
    notifications: allNotifications,
    pagination: lastPage?.pagination,
    totalCount: lastPage?.pagination?.totalItems || 0,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    error: query.error,
    refetch: query.refetch,
  };
};