import { api } from "@/services/api";
import {
  CreateProductWorkbenchGenerationJobDto,
  GenerationJobType,
  PaginationHeader,
  ProductWorkbenchGenerationJob,
  ProductWorkbenchGenerationJobParams,
  ProductWorkbenchGenerationJobStatus,
  UpdateProductWorkbenchGenerationJobDto,
  WorkbenchGenerationStatusType,
} from "../types";

const BASE_URL = "/ProductWorkbenchGenerationJob";

export const getProductWorkbenchGenerationJobs = async (
  params: ProductWorkbenchGenerationJobParams,
): Promise<{
  data: ProductWorkbenchGenerationJob[];
  pagination: PaginationHeader;
}> => {
  const response = await api.get<ProductWorkbenchGenerationJob[]>(BASE_URL, {
    params: {
      ProductWorkbenchId: params.ProductWorkbenchId,
      Status: params.Status,
      Type: params.Type,
      ExternalJobId: params.ExternalJobId,
      PageNumber: params.PageNumber || 1,
      PageSize: params.PageSize || 10,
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

export const getProductWorkbenchGenerationJob = async (id: number): Promise<ProductWorkbenchGenerationJob> => {
  const response = await api.get<ProductWorkbenchGenerationJob>(`${BASE_URL}/${id}`);
  return response.data;
};

export const createProductWorkbenchGenerationJob = async (
  data: CreateProductWorkbenchGenerationJobDto,
): Promise<{
  id: number;
  data: { productWorkbenchGenerationJobId: number; productWorkbenchGenerationJobType?: GenerationJobType };
  isSuccess: boolean;
  message: string | null;
}> => {
  const response = await api.post(BASE_URL, data);
  return response.data;
};

export const updateProductWorkbenchGenerationJob = async (
  data: UpdateProductWorkbenchGenerationJobDto,
): Promise<ProductWorkbenchGenerationJob> => {
  const response = await api.put<ProductWorkbenchGenerationJob>(BASE_URL, data);
  return response.data;
};

export const deleteProductWorkbenchGenerationJob = async (id: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${id}`);
};

export const startProductWorkbenchGenerationJob = async (
  id: number,
  type: GenerationJobType,
): Promise<ProductWorkbenchGenerationJobStatus> => {
  // Image generation uses /image endpoint, video uses /start endpoint
  const endpoint = type === GenerationJobType.Image ? `${BASE_URL}/${id}/image` : `${BASE_URL}/${id}/start`;

  if (type === GenerationJobType.Image) {
    // Image endpoint returns Blob, but we need to handle it differently
    await api.post(endpoint, null, {
      responseType: "blob",
    });
    // Return a mock status since image endpoint doesn't return status
    return {
      status: WorkbenchGenerationStatusType.Running,
      jobId: null,
      error: null,
      outputUrl: null,
    };
  }

  const response = await api.post<ProductWorkbenchGenerationJobStatus>(endpoint);
  return response.data;
};

export const generateProductWorkbenchGenerationJobImage = async (id: number): Promise<Blob> => {
  const response = await api.post(`${BASE_URL}/${id}/image`, null, {
    responseType: "blob",
  });
  return response.data;
};

export const handleProductWorkbenchGenerationJobWebhook = async (token: string, payload: unknown): Promise<void> => {
  await api.post(`${BASE_URL}/webhook`, payload, {
    params: { token },
  });
};
