import { api } from "@/services/api";
import { AishaAIContent, AishaAIContentsParams } from "../types/aisha-ai-contents.types";

export const getAishaAIContents = async (params: AishaAIContentsParams) => {
  const queryParams = new URLSearchParams();

  if (params.UserId) queryParams.append("UserId", params.UserId.toString());
  if (params.Email) queryParams.append("Email", params.Email);
  if (params.ContentType !== undefined) queryParams.append("ContentType", params.ContentType.toString());
  if (params.TriggeredFrom !== undefined) queryParams.append("TriggeredFrom", params.TriggeredFrom.toString());
  if (params.SchedulerStatus !== undefined) queryParams.append("SchedulerStatus", params.SchedulerStatus.toString());
  if (params.BrandMode !== undefined) queryParams.append("BrandMode", params.BrandMode.toString());
  if (params.StartDate) queryParams.append("StartDate", params.StartDate);
  if (params.EndDate) queryParams.append("EndDate", params.EndDate);

  queryParams.append("PageNumber", params.PageNumber.toString());
  queryParams.append("PageSize", params.PageSize.toString());

  const response = await api.get<AishaAIContent[]>(`/AdminUser/aisha-ai-contents?${queryParams.toString()}`);

  return response;
};
