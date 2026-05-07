import { api } from "@/services/api";
import type { UserAiPersonaProfile } from "../types/ai-persona-profile.types";

export const getUserAiPersonaProfiles = async (userId: number) => {
  const response = await api.get<UserAiPersonaProfile[]>(`/AdminUser/${userId}/ai-persona-profiles`);
  return response;
};
