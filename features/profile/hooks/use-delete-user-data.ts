import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ONBOARDING_ACTIVE_KEY } from "@/context/brand-setup-context";
import { ApiOnboardingStep } from "@/features/onboarding/config/onboarding-config";
import { AuthUser } from "@/types/auth";
import { DeleteUserDataPayload, deleteUserData } from "../services/user-data-mgt.service";

/**
 * Hook for deleting user's social media data
 * Clears all cached queries on success
 */
export const useDeleteUserData = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: DeleteUserDataPayload) => deleteUserData(payload),
    onSuccess: () => {
      // Update currentUser in-place BEFORE removing other queries.
      // Using queryClient.clear() would trigger a background refetch of currentUser,
      // which could overwrite our step=1 with the backend's stale step=5, causing
      // OnboardingCompletedCheck to redirect back to /dashboard.
      queryClient.setQueryData(["currentUser"], (old: AuthUser | undefined) => {
        if (!old) return old;
        return { ...old, onboardingStep: ApiOnboardingStep.WELCOME, brandId: null };
      });

      // Remove all other cached data (social, brand, content, etc.)
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "currentUser",
      });

      sessionStorage.removeItem(ONBOARDING_ACTIVE_KEY);
      toast.success("Your data has been deleted successfully");

      router.push("/onboarding/welcome");
    },
    onError: (error: unknown) => {
      const axiosError = error as { response?: { data?: { message?: string } }; message?: string };
      const errorMessage =
        axiosError?.response?.data?.message || axiosError?.message || "Failed to delete data. Please try again.";
      toast.error(errorMessage);
    },
  });
};
