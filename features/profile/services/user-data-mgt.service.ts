import { api } from "@/services/api";

export interface DeleteUserDataPayload {
  deleteUserData: boolean;
  deleteUserAccount: boolean;
}

/**
 * Delete user data and/or account
 * @param payload - Deletion configuration
 * @returns Promise<void>
 */
export const deleteUserData = async (
  payload: DeleteUserDataPayload
): Promise<void> => {
  await api.post("/userDataMgt", payload);
};
