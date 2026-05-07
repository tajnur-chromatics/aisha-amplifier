import { api } from "@/services/api";
import type {
  AishaAIContent,
  AishaAIContentsResponse,
  PaginationHeader,
  RegenerateImageRequest,
  RegenerateImageResponse,
} from "../types";

const BASE_URL = "/AishaAIContent";

export const getAishaAIContents = async (
  pagination?: Partial<PaginationHeader>,
  schedulerStatus?: number,
): Promise<{
  data: AishaAIContentsResponse;
  pagination: PaginationHeader;
}> => {
  const response = await api.get<AishaAIContentsResponse>(BASE_URL, {
    params: {
      PageNumber: pagination?.currentPage || 1,
      PageSize: pagination?.itemsPerPage || 15,
      ...(schedulerStatus !== undefined && { SchedulerStatus: schedulerStatus }),
    },
  });

  const paginationHeader = response.headers["pagination"];
  const parsedPagination: PaginationHeader = paginationHeader
    ? JSON.parse(paginationHeader)
    : {
        currentPage: 1,
        itemsPerPage: 15,
        totalItems: 0,
        totalPages: 0,
      };

  return {
    data: response.data,
    pagination: parsedPagination,
  };
};

export const getAishaAIContent = async (bentoAIContentId: number): Promise<AishaAIContent> => {
  const response = await api.get<AishaAIContent>(`${BASE_URL}/${bentoAIContentId}`);
  return response.data;
};

export const deleteAishaAIContent = async (bentoAIContentId: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${bentoAIContentId}`);
};

export const regenerateImage = async (request: RegenerateImageRequest): Promise<RegenerateImageResponse> => {
  const response = await api.post<RegenerateImageResponse>(`${BASE_URL}/regenerate-image`, request);
  return response.data;
};
