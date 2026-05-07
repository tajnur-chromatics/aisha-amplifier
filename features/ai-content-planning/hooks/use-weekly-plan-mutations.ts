"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createAdvanceContentRequest,
  deleteAdvanceContentRequest,
  updateAdvanceContentRequest,
} from "../services/advance-content-request.service";
import type { CreateAdvanceContentRequest, UpdateAdvanceContentRequest } from "../types";

export const useCreateWeeklyPlanItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateAdvanceContentRequest) => createAdvanceContentRequest(request),
    onSuccess: () => {
      toast.success("Plan item created");
      queryClient.invalidateQueries({ queryKey: ["weekly-plan"] });
    },
    onError: () => {
      toast.error("Failed to create plan item");
    },
  });
};

export const useUpdateWeeklyPlanItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateAdvanceContentRequest) => updateAdvanceContentRequest(request),
    onSuccess: () => {
      toast.success("Plan item updated");
      queryClient.invalidateQueries({ queryKey: ["weekly-plan"] });
    },
    onError: () => {
      toast.error("Failed to update plan item");
    },
  });
};

export const useDeleteWeeklyPlanItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteAdvanceContentRequest(id),
    onSuccess: () => {
      toast.success("Plan item deleted");
      queryClient.invalidateQueries({ queryKey: ["weekly-plan"] });
    },
    onError: () => {
      toast.error("Failed to delete plan item");
    },
  });
};
