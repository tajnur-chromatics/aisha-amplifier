"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/services/api";
import { formatLocalDate } from "@/utils/date";

export const useViewLog = () => {
  const [targetDate, setTargetDate] = useState<Date | null>(null);

  const query = useQuery({
    queryKey: ["log", "view", targetDate],
    enabled: !!targetDate,
    queryFn: async () => {
      if (!targetDate) throw new Error("No date selected");
      const dateParam = formatLocalDate(targetDate);
      const params = new URLSearchParams({ targetDate: dateParam });
      const response = await api.get(`/AdminDashboard/download-log?${params}`, {
        responseType: "blob",
      });
      // Convert blob to text
      const text = await response.data.text();
      return text;
    },
  });

  const viewLog = (date: Date) => {
    setTargetDate(date);
  };

  return {
    viewLog,
    data: query.data,
    isLoading: query.isFetching,
    error: query.error,
    isSuccess: query.isSuccess,
  };
};

export const useCheckLogAvailability = () => {
  const mutation = useMutation({
    mutationFn: async (targetDate: Date) => {
      const dateParam = formatLocalDate(targetDate);
      const params = new URLSearchParams({ targetDate: dateParam });
      await api.get(`/AdminDashboard/download-log?${params}`, {
        responseType: "blob",
      });
      // If we get here, logs are available
      return true;
    },
  });

  const checkAvailability = async (targetDate: Date) => {
    try {
      const available = await mutation.mutateAsync(targetDate);
      return available;
    } catch {
      // If the request fails (404, 400, etc.), logs are not available
      return false;
    }
  };

  return {
    checkAvailability,
    isLoading: mutation.isPending,
  };
};
