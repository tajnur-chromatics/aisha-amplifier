import { api } from "@/services/api";
import type { AdminUserPagePreference } from "../types/admin-user-page-preference.types";

export const getUserPagePreferences = async (userId: number) => {
  const response = await api.get<AdminUserPagePreference[]>(`/AdminUser/${userId}/page-preferences`);
  return response;
};
