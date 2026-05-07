import { api } from "@/services/api";
import {
  InstagramAuthResponse,
  InstagramCallbackRequest,
  InstagramCallbackResponse,
} from "../types";

export const getInstagramAuthUrl =
  async (): Promise<InstagramAuthResponse> => {
    const response = await api.get("/InstagramDirect/auth/instagram");
    return response.data;
  };

export const completeInstagramAuth = async (
  callbackData: InstagramCallbackRequest
): Promise<InstagramCallbackResponse> => {
  const response = await api.post(
    "/InstagramDirect/auth/instagram/callback",
    callbackData
  );
  return response.data;
};
