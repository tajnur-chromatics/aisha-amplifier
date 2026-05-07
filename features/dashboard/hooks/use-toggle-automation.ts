import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/services/api";
import type { ToggleAutomationRequest } from "../types";

export function useToggleAutomation() {
  const queryClient = useQueryClient();

  const toggleMutation = useMutation({
    mutationFn: async (request: ToggleAutomationRequest) => {
      const response = await api.post("/SocialMedia/ToggleAutomation", request);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Automation updated successfully");
      queryClient.invalidateQueries({ queryKey: ["automationStatus"] });
    },
    onError: () => {
      toast.error("Failed to update automation");
    },
  });

  /**
   * Check if a specific toggle call is currently pending.
   * Pass partial request fields to match against the in-flight mutation variables.
   */
  const isTogglingFor = (match: Partial<ToggleAutomationRequest>): boolean => {
    if (!toggleMutation.isPending || !toggleMutation.variables) return false;
    const vars = toggleMutation.variables;
    return Object.entries(match).every(
      ([key, value]) => vars[key as keyof ToggleAutomationRequest] === value,
    );
  };

  return { toggleMutation, isTogglingFor };
}
