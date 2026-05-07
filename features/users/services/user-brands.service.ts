import { api } from "@/services/api";
import type { AdminUserBrand } from "../types/admin-user-page-preference.types";

export const getUserBrands = async (userId: number) => {
  const response = await api.get<AdminUserBrand[]>(`/AdminUser/brands`, {
    params: { UserId: userId },
  });
  return response;
};
