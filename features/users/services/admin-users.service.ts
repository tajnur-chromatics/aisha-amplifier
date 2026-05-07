import type { UserFilter } from "@/features/aisha-ledger/types";
import { api } from "@/services/api";

export const getAdminUsers = async (): Promise<UserFilter[]> => {
  const response = await api.get<UserFilter[]>("/AdminUser?PageNumber=1&PageSize=100");
  return Array.isArray(response.data) ? response.data : [];
};
