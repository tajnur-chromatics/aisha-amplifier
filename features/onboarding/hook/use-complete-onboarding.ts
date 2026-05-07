import { useQueryClient } from "@tanstack/react-query";
import { ApiOnboardingStep } from "@/features/onboarding/config/onboarding-config";
import { AuthUser } from "@/types/auth";

export function useCompleteOnboarding() {
  const queryClient = useQueryClient();

  return () => {
    // Read from cache directly to avoid stale closure over `user` from useAuth()
    const user = queryClient.getQueryData<AuthUser>(["currentUser"]);
    if (user) {
      queryClient.setQueryData(["currentUser"], {
        ...user,
        onboardingStep: ApiOnboardingStep.COMPLETED,
      });

      // Invalidate facebook queries to ensure ConnectPagesGate gets latest connection state
      queryClient.invalidateQueries({ queryKey: ["facebook-user-social-tokens"] });
      queryClient.invalidateQueries({ queryKey: ["facebook-all-pages"] });
      queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });
    }
  };
}
