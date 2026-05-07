import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth/auth-context";
import {
  deleteUserData,
  DeleteUserDataPayload,
} from "../services/user-data-mgt.service";

/**
 * Hook for deleting user's account
 * Logs out user and redirects to home on success
 */
export const useDeleteAccount = () => {
  const router = useRouter();
  const { logout } = useAuth();

  return useMutation({
    mutationFn: (payload: DeleteUserDataPayload) => deleteUserData(payload),
    onSuccess: () => {
      toast.success("Your account has been deleted successfully");

      // Logout will clear token and call queryClient.clear()
      logout();

      // Redirect to home page
      router.push("/");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete account. Please try again.";
      toast.error(errorMessage);
    },
  });
};
