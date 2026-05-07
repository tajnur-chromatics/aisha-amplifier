import { api } from "@/services/api";
import {
  CreateUserPostPreferenceRequest,
  UpdateUserPostPreferenceRequest,
  UserPostPreferenceResponse,
  UserPostPreferencesResponse,
} from "../types";

const BASE_URL = "/UserPostPreference";

export const getUserPostPreferences =
  async (): Promise<UserPostPreferencesResponse> => {
    const response = await api.get(BASE_URL);
    return response.data;
  };

export const createUserPostPreference = async (
  request: CreateUserPostPreferenceRequest
): Promise<UserPostPreferenceResponse> => {
  const response = await api.post(BASE_URL, request);
  return response.data;
};

export const updateUserPostPreference = async (
  request: UpdateUserPostPreferenceRequest
): Promise<void> => {
  await api.put(BASE_URL, request);
};

export const deleteUserPostPreference = async (
  userPostPreferenceId: number
): Promise<void> => {
  await api.delete(`${BASE_URL}/${userPostPreferenceId}`);
};
