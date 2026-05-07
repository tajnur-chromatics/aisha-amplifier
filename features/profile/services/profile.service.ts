import { api } from "@/services/api";
import { UpdateProfileRequest } from "../types";

export const updateProfile = async (data: UpdateProfileRequest): Promise<void> => {
  await api.put("/account/update-profile", data);
  // 204 No Content - no response body
};
