import { api } from "@/services/api";
import {
  ErroredAdvancedContentRequest,
  ErroredAdvancedContentRequestsParams,
} from "../types/errored-advanced-content.types";

export const getErroredAdvancedContentRequests = async (params: ErroredAdvancedContentRequestsParams) => {
  const queryParams = new URLSearchParams();

  if (params.UserId) queryParams.append("UserId", params.UserId.toString());
  if (params.Platform) queryParams.append("Platform", params.Platform);
  if (params.Email) queryParams.append("Email", params.Email);
  if (params.StartDate) queryParams.append("StartDate", params.StartDate);
  if (params.EndDate) queryParams.append("EndDate", params.EndDate);

  queryParams.append("PageNumber", params.PageNumber.toString());
  queryParams.append("PageSize", params.PageSize.toString());

  const response = await api.get<ErroredAdvancedContentRequest[]>(
    `/AdminUser/errored-advanced-content-requests?${queryParams.toString()}`,
  );

  return response;
};
