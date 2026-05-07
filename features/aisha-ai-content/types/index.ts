import { AishaContentType, PaginationHeader, TriggeredFrom } from "@/features/aisha-scheduler/types";

export { AishaContentType, TriggeredFrom };
export type { PaginationHeader };

export interface AishaAIContent {
  bentoAIContentId: number;
  textContent: string;
  mediaUrl: string;
  contentType: AishaContentType;
  triggeredFrom: TriggeredFrom;
  sentimentAnalysisJson: string;
  postSentiment: string;
  engagementScore: number;
  userId: number;
  status: number;
}

export type AishaAIContentsResponse = AishaAIContent[];

export interface RegenerateImageRequest {
  mediaUrl: string;
  prompt: string;
}

export interface RegenerateImageResponse {
  image_url: string;
  prompt_used: string;
  success: boolean;
  error: string | null;
}
