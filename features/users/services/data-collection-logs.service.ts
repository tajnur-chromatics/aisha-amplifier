import { api } from "@/services/api";
import { DataCollectionLogsParams, UserDataCollectionLogDto } from "../types/data-collection-logs.types";

export const getDataCollectionLogs = async (params: DataCollectionLogsParams) => {
  const queryParams = new URLSearchParams();

  queryParams.append("UserId", params.UserId.toString());
  queryParams.append("PageNumber", params.PageNumber.toString());
  queryParams.append("PageSize", params.PageSize.toString());

  if (params.UserPageTokenId) queryParams.append("UserPageTokenId", params.UserPageTokenId.toString());
  if (params.BrandId) queryParams.append("BrandId", params.BrandId.toString());
  if (params.Platform) queryParams.append("Platform", params.Platform);
  if (params.ProcessName) queryParams.append("ProcessName", params.ProcessName);
  if (params.Status) queryParams.append("Status", params.Status);
  if (params.StartDate) queryParams.append("StartDate", params.StartDate);
  if (params.EndDate) queryParams.append("EndDate", params.EndDate);
  if (params.IsAdminTriggered) queryParams.append("IsAdminTriggered", params.IsAdminTriggered);
  if (params.CorrelationId) queryParams.append("CorrelationId", params.CorrelationId);

  const response = await api.get<UserDataCollectionLogDto[]>(
    `/AdminUser/data-collection-logs?${queryParams.toString()}`,
  );

  return response;
};
