export interface AnalyzeUserBrandDataRequest {
  userId: number;
  brandId: number;
}

export interface AnalyzeUserBrandDataResponse {
  id: number;
  data: string;
  isSuccess: boolean;
  message: string;
}

export interface PageTokenSettingsRequest {
  userPageTokenId: number;
  brandId: number;
  canCreateVideo: boolean;
  isAutoGenerationEnabled: boolean;
  isAutoPublishEnabled: boolean;
  isAutoReplyPublishForComment: boolean;
  isActive: boolean;
  isConnected: boolean;
}

export interface PageTokenSettingsResponse {
  id: number;
  data: string;
  isSuccess: boolean;
  message: string;
}
