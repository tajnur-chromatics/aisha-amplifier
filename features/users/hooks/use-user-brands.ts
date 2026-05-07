import { useQuery } from "@tanstack/react-query";
import { getUserBrands } from "../services/user-brands.service";

export const useUserBrands = (userId: number) => {
  const query = useQuery({
    queryKey: ["user-brands", userId],
    queryFn: async () => {
      const response = await getUserBrands(userId);
      return response.data;
    },
    enabled: !!userId,
    staleTime: 0,
  });

  return {
    brands: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
