import { api } from "@/services/api";
import type { PageTokensParams, SocialTokensParams, UserPageToken, UserSocialToken } from "../types/user-tokens.types";

export const getUserPageTokens = async (params: PageTokensParams) => {
  const queryParams = new URLSearchParams();

  if (params.userSocialTokenId !== undefined) {
    queryParams.append("userSocialTokenId", params.userSocialTokenId.toString());
  }

  const queryString = queryParams.toString();
  const url = `/AdminUser/${params.userId}/page-tokens${queryString ? `?${queryString}` : ""}`;

  const response = await api.get<UserPageToken[]>(url);
  return response;
};

export const getUserSocialTokens = async (params: SocialTokensParams) => {
  const response = await api.get<UserSocialToken[]>(`/AdminUser/${params.userId}/social-tokens`);
  return response;
};
