import { api } from "@/services/api";
import { FacebookAuthResponse, FacebookCallbackRequest, FacebookCallbackResponse } from "../types";

export const getFacebookAuthUrl = async (): Promise<FacebookAuthResponse> => {
  const response = await api.get("/SocialMedia/auth/facebook");
  return response.data;
};

export const completeFacebookAuth = async (
  callbackData: FacebookCallbackRequest
): Promise<FacebookCallbackResponse> => {
  const response = await api.post("/SocialMedia/auth/facebook/callback", callbackData);
  return response.data;
};