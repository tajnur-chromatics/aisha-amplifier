import { api } from "@/services/api";

export interface TrainAIResponse {
  isSuccess: boolean;
  message?: string;
}

export const trainWithUserData = async (): Promise<TrainAIResponse> => {
  const response = await api.post("/UserDataTrain/TrainWithUserData");
  return response.data;
};