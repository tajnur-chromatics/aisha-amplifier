"use client";

import { useMutation } from "@tanstack/react-query";
import { api } from "@/services/api";
import { formatLocalDate } from "@/utils/date";

export const useDownloadLog = () => {
  const mutation = useMutation({
    mutationFn: async (targetDate: Date) => {
      const dateParam = formatLocalDate(targetDate);
      const params = new URLSearchParams({ targetDate: dateParam });
      const response = await api.get<Blob>(`/AdminDashboard/download-log?${params}`, {
        responseType: "blob",
      });
      return { blob: response.data, dateParam };
    },
  });

  const download = async (targetDate: Date) => {
    const result = await mutation.mutateAsync(targetDate);
    if (result?.blob) {
      const url = URL.createObjectURL(result.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `log-${result.dateParam}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  return {
    download,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
};
