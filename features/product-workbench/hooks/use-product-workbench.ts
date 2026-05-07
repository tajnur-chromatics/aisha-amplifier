"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createProductWorkbench,
  deleteProductWorkbench,
  getProductWorkbench,
  getProductWorkbenches,
  updateProductWorkbench,
} from "../services/product-workbench.service";
import type { CreateProductWorkbenchDto, ProductWorkbenchParams, UpdateProductWorkbenchDto } from "../types";

export const useProductWorkbenches = (params: ProductWorkbenchParams) => {
  const query = useQuery({
    queryKey: ["product-workbenches", params],
    queryFn: () => getProductWorkbenches(params),
    enabled: !!params.BrandId,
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

export const useProductWorkbench = (id: number | undefined) => {
  const query = useQuery({
    queryKey: ["product-workbench", id],
    queryFn: () => getProductWorkbench(id!),
    enabled: !!id,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useCreateProductWorkbench = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProductWorkbenchDto) => createProductWorkbench(data),
    onSuccess: (_data, variables) => {
      toast.success("Workbench created");
      if (variables.brandId) {
        queryClient.invalidateQueries({
          queryKey: ["product-workbenches"],
        });
      }
    },
    onError: () => {
      toast.error("Failed to create workbench");
    },
  });
};

export const useUpdateProductWorkbench = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProductWorkbenchDto) => updateProductWorkbench(data),
    onSuccess: (_data, variables) => {
      toast.success("Workbench updated");
      queryClient.invalidateQueries({
        queryKey: ["product-workbench", variables.productWorkbenchId],
      });
      queryClient.invalidateQueries({
        queryKey: ["product-workbenches"],
      });
    },
    onError: () => {
      toast.error("Failed to update workbench");
    },
  });
};

export const useDeleteProductWorkbench = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteProductWorkbench(id),
    onSuccess: () => {
      toast.success("Workbench deleted");
      queryClient.invalidateQueries({
        queryKey: ["product-workbenches"],
      });
    },
    onError: () => {
      toast.error("Failed to delete workbench");
    },
  });
};
