import { api } from "@/services/api";
import { DataCollectionRequest, DataCollectionResponse } from "../types";

export const collectInstagramData = async (
  request: DataCollectionRequest
): Promise<DataCollectionResponse> => {
  const response = await api.post("/UserDataCollection/InstagramMedia", request);
  return response.data;
};

export const collectFacebookData = async (
  request: DataCollectionRequest
): Promise<DataCollectionResponse> => {
  const response = await api.post("/UserDataCollection/FacebookPost", request);
  return response.data;
};

export const collectTikTokData = async (
  request: DataCollectionRequest
): Promise<DataCollectionResponse> => {
  const response = await api.post("/UserDataCollection/TikTokPost", request);
  return response.data;
};