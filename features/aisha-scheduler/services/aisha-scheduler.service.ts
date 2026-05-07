import { api } from "@/services/api";
import { isAxiosError } from "@/utils/error";
import type {
  AishaScheduler,
  AishaSchedulerParams,
  AishaSchedulersResponse,
  CreateAishaAIContentRequest,
  CreateAishaAIContentResponse,
  CreateAishaSchedulerRequest,
  CreateAishaSchedulerResponse,
  ImproveContentRequest,
  ImproveContentResponse,
  PaginationHeader,
  PublishInstantlyRequest,
  PublishInstantlyResponse,
  UpdateAishaAIContentRequest,
  UpdateAishaSchedulerRequest,
  UpdateAishaSchedulerStatusRequest,
} from "../types";

const BASE_URL = "/AishaScheduler";

export const getAishaSchedulerById = async (id: number): Promise<AishaScheduler | null> => {
  try {
    const response = await api.get<AishaScheduler>(`${BASE_URL}/${id}`);
    return response.data;
  } catch (error: unknown) {
    // Backend returns 400 with "No Data Found" for deleted/missing schedulers
    if (isAxiosError(error) && error.response?.status === 400 && error.response.data === "No Data Found") {
      return null;
    }
    throw error;
  }
};

export const getAishaSchedulers = async (
  params?: AishaSchedulerParams,
  pagination?: Partial<PaginationHeader>,
): Promise<{
  data: AishaSchedulersResponse;
  pagination: PaginationHeader;
}> => {
  const response = await api.get<AishaSchedulersResponse>(BASE_URL, {
    params: {
      ...params,
      PageNumber: pagination?.currentPage || 1,
      PageSize: pagination?.itemsPerPage || 10,
    },
  });

  const paginationHeader = response.headers["pagination"];
  const parsedPagination: PaginationHeader = paginationHeader
    ? JSON.parse(paginationHeader)
    : {
        currentPage: 1,
        itemsPerPage: 10,
        totalItems: 0,
        totalPages: 0,
      };

  return {
    data: response.data,
    pagination: parsedPagination,
  };
};

export const createAishaScheduler = async (
  request: CreateAishaSchedulerRequest,
): Promise<CreateAishaSchedulerResponse> => {
  const response = await api.post<CreateAishaSchedulerResponse>(BASE_URL, request);
  return response.data;
};

export const updateAishaScheduler = async (request: UpdateAishaSchedulerRequest): Promise<void> => {
  await api.put(BASE_URL, request);
};

export const updateAishaSchedulerStatus = async (request: UpdateAishaSchedulerStatusRequest): Promise<void> => {
  await api.post(`${BASE_URL}/update-status`, request);
};

export const deleteAishaScheduler = async (bentoSchedulerId: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${bentoSchedulerId}`);
};

export const updateAishaAIContent = async (request: UpdateAishaAIContentRequest): Promise<void> => {
  await api.put("/AishaAIContent", request);
};

export const improveContent = async (request: ImproveContentRequest): Promise<string> => {
  const response = await api.post<ImproveContentResponse>("/AishaAIContent/improve", request);
  return response.data.data;
};

export const publishInstantly = async (request: PublishInstantlyRequest): Promise<string> => {
  const response = await api.post<PublishInstantlyResponse>("/AishaAIContent/PublishInstantly", request);

  if (!response.data.isSuccess) {
    throw new Error(response.data.message || "Failed to publish post");
  }

  return response.data.data;
};

export interface DeletePublishedPostResponse {
  id: number;
  data: unknown;
  isSuccess: boolean;
  message: string;
}

export const deletePublishedPost = async (schedulerId: number): Promise<DeletePublishedPostResponse> => {
  const response = await api.delete<DeletePublishedPostResponse>(`/SocialContentDeletion/post/${schedulerId}`);
  return response.data;
};

export const deleteAishaAIContent = async (bentoAIContentId: number): Promise<void> => {
  await api.delete(`/AishaAIContent/${bentoAIContentId}`);
};

export const createAishaAIContent = async (
  request: CreateAishaAIContentRequest,
): Promise<CreateAishaAIContentResponse> => {
  const response = await api.post<CreateAishaAIContentResponse>("/AishaAIContent/create", request);
  return response.data;
};

export const getSchedulesByContentId = async (bentoAIContentId: number): Promise<AishaSchedulersResponse> => {
  const response = await api.get<AishaSchedulersResponse>(`${BASE_URL}/GetSchedulesByContentId`, {
    params: {
      AishaAIContentId: bentoAIContentId,
      PageNumber: 1,
      PageSize: 100,
    },
  });
  return response.data;
};
