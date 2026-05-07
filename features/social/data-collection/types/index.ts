export interface DataCollectionRequest {
  Limit: number;
  UserSocialTokenId?: number;
}

export interface DataCollectionResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export type DataCollectionPlatform = 'facebook' | 'instagram' | 'tiktok' ;