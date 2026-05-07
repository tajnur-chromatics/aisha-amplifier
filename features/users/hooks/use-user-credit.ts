import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addUserCredit, deductUserCredit, getUserCredit } from "../services/user-credit.service";
import { AddUserCreditDto, DeductUserCreditDto } from "../types/user-credit.types";

export const useUserCredit = (userId?: number) => {
  const query = useQuery({
    queryKey: ["user-credit", userId],
    queryFn: () => getUserCredit(userId!),
    enabled: !!userId,
  });

  return {
    credit: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
};

export const useAddUserCredit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AddUserCreditDto) => addUserCredit(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["user-credit", variables.userId],
      });
    },
  });
};

export const useDeductUserCredit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: DeductUserCreditDto) => deductUserCredit(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["user-credit", variables.userId],
      });
    },
  });
};
