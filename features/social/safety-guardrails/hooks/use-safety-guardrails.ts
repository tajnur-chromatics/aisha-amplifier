import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSafetyGuardrails,
  saveSafetyGuardrails,
  deleteSafetyGuardrails,
} from "../services/safety-guardrails.service";
import type { SafetyGuardrailsFormData } from "../validation";

const QUERY_KEY = ["safetyGuardrails"];

export const useSafetyGuardrails = () => {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: getSafetyGuardrails,
    retry: false,
  });
};

export const useSaveSafetyGuardrails = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SafetyGuardrailsFormData) => saveSafetyGuardrails(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
};

export const useDeleteSafetyGuardrails = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteSafetyGuardrails(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
};
