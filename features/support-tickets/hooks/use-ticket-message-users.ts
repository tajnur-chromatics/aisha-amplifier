/**
 * Hook for fetching user names by their IDs from the AdminUser API.
 * Used in ticket detail pages to display sender names on message bubbles.
 */
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";

interface UserNamesResponse {
  userId: number;
  name: string;
}

export const useTicketMessageUsers = (userIds: number[]) => {
  return useQuery<Record<number, string>>({
    queryKey: ["ticket-message-users", userIds.sort()],
    queryFn: async () => {
      if (userIds.length === 0) return {};

      // Fetch all users with a large page size to cover all relevant users
      const response = await api.get<UserNamesResponse[]>("/AdminUser", {
        params: {
          PageNumber: 1,
          PageSize: 100,
        },
      });

      const users = response.data;
      const userMap: Record<number, string> = {};

      for (const user of users) {
        if (userIds.includes(user.userId)) {
          userMap[user.userId] = user.name;
        }
      }

      return userMap;
    },
    enabled: userIds.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
