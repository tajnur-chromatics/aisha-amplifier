import { useAuth } from "@/context/auth/auth-context";

/**
 * Hook to determine if AI training features should be shown.
 * Returns false for Aisha users, true for all other users.
 */
export const useShowAiTraining = () => {
  const { user } = useAuth();
  // Show AI training only for non-Aisha users
  return user?.userType !== "Bento";
};
