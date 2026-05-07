"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createProductWorkbenchGenerationJob,
  deleteProductWorkbenchGenerationJob,
  generateProductWorkbenchGenerationJobImage,
  getProductWorkbenchGenerationJob,
  getProductWorkbenchGenerationJobs,
  startProductWorkbenchGenerationJob,
  updateProductWorkbenchGenerationJob,
} from "../services/product-workbench-generation-job.service";
import {
  type CreateProductWorkbenchGenerationJobDto,
  type GenerationJobType,
  type ProductWorkbenchGenerationJobParams,
  type UpdateProductWorkbenchGenerationJobDto,
  WorkbenchGenerationStatusType,
} from "../types";

export const useProductWorkbenchGenerationJobs = (params: ProductWorkbenchGenerationJobParams) => {
  const query = useQuery({
    queryKey: ["product-workbench-generation-jobs", params],
    queryFn: () => getProductWorkbenchGenerationJobs(params),
    enabled: !!params.ProductWorkbenchId,
    placeholderData: (previousData) => previousData,
  });

  return {
    data: query.data?.data,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useProductWorkbenchGenerationJob = (id: number | undefined, pollForVideo = false) => {
  const query = useQuery({
    queryKey: ["product-workbench-generation-job", id],
    queryFn: () => getProductWorkbenchGenerationJob(id!),
    enabled: !!id,
    refetchInterval: (query) => {
      if (!pollForVideo) return false;
      const data = query.state.data;
      if (
        data &&
        [
          WorkbenchGenerationStatusType.Succeeded,
          WorkbenchGenerationStatusType.Failed,
          WorkbenchGenerationStatusType.Cancelled,
          WorkbenchGenerationStatusType.Expired,
        ].includes(data.status)
      ) {
        return false;
      }
      return 10000;
    },
    refetchIntervalInBackground: false,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useCreateProductWorkbenchGenerationJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProductWorkbenchGenerationJobDto) => createProductWorkbenchGenerationJob(data),
    onSuccess: async (response, variables) => {
      toast.success("Generation job created");
      queryClient.invalidateQueries({
        queryKey: ["product-workbench-generation-jobs"],
      });
      // Auto-start the job using the returned ID
      if (response?.id) {
        try {
          await startProductWorkbenchGenerationJob(response.id, variables.type);
          toast.success("Generation job started");
          queryClient.invalidateQueries({ queryKey: ["product-workbench-generation-job", response.id] });
          queryClient.invalidateQueries({ queryKey: ["product-workbench-generation-jobs"] });
        } catch {
          // Start failed - job created but not started, user can manually start
          toast.error("Job created but failed to auto-start");
        }
      }
    },
    onError: () => {
      toast.error("Failed to create generation job");
    },
  });
};

export const useUpdateProductWorkbenchGenerationJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProductWorkbenchGenerationJobDto) => updateProductWorkbenchGenerationJob(data),
    onSuccess: (_data, variables) => {
      toast.success("Generation job updated");
      queryClient.invalidateQueries({
        queryKey: ["product-workbench-generation-job", variables.productWorkbenchGenerationJobId],
      });
      queryClient.invalidateQueries({
        queryKey: ["product-workbench-generation-jobs"],
      });
    },
    onError: () => {
      toast.error("Failed to update generation job");
    },
  });
};

export const useDeleteProductWorkbenchGenerationJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteProductWorkbenchGenerationJob(id),
    onSuccess: () => {
      toast.success("Generation job deleted");
      queryClient.invalidateQueries({
        queryKey: ["product-workbench-generation-jobs"],
      });
    },
    onError: () => {
      toast.error("Failed to delete generation job");
    },
  });
};

export const useStartProductWorkbenchGenerationJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, type }: { id: number; type: GenerationJobType }) => startProductWorkbenchGenerationJob(id, type),
    onSuccess: (_data, { id }) => {
      toast.success("Generation job started");
      queryClient.invalidateQueries({
        queryKey: ["product-workbench-generation-job", id],
      });
      queryClient.invalidateQueries({
        queryKey: ["product-workbench-generation-jobs"],
      });
    },
    onError: () => {
      toast.error("Failed to start generation job");
    },
  });
};

export const useGenerateProductWorkbenchGenerationJobImage = () => {
  return useMutation({
    mutationFn: (id: number) => generateProductWorkbenchGenerationJobImage(id),
    onError: () => {
      toast.error("Failed to generate image");
    },
  });
};
