import { api } from "@/services/api";
import { AddUserCreditDto, DeductUserCreditDto, UserCreditDto } from "../types/user-credit.types";

export const getUserCredit = async (userId: number) => {
  const response = await api.get<UserCreditDto>(`/Billing/user-credit/admin?userId=${userId}`);
  return response.data;
};

export const addUserCredit = async (data: AddUserCreditDto) => {
  const response = await api.post("/Billing/add-user-credit", data);
  return response.data;
};

export const deductUserCredit = async (data: DeductUserCreditDto) => {
  const response = await api.post("/Billing/deduct-user-credit", data);
  return response.data;
};
