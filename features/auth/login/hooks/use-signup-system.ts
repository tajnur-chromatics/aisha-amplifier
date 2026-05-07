"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";

export const useSignupSystem = () => {
  /**
   * Fetch function
   */
  const fetchSignupSystem = async (): Promise<string> => {
    const response = await api.get<string>("/SendInvite/GetSignupSystem");
    return response.data;
  };

  /**
   * Query hook
   */
  const query = useQuery<string, Error>({
    queryKey: ["signup-system"],
    queryFn: fetchSignupSystem,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
