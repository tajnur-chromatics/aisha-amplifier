export enum AishaContentType {
  Text = 0,
  Image = 1,
  Video = 2,
}

export const AishaContentTypeLabel: Record<AishaContentType, string> = {
  [AishaContentType.Text]: "Text",
  [AishaContentType.Image]: "Image",
  [AishaContentType.Video]: "Video",
};

export enum TriggeredFrom {
  User = 1,
  Auto = 2,
  ManuallyCreated = 3,
}

export const TriggeredFromLabel: Record<TriggeredFrom, string> = {
  [TriggeredFrom.User]: "User",
  [TriggeredFrom.Auto]: "Auto",
  [TriggeredFrom.ManuallyCreated]: "Manually Created",
};

export enum AishaSchedulerStatus {
  Draft = 1,
  Scheduled = 2,
  Published = 3,
  Blocked = 4,
  Failed = 5,
}

export const AishaSchedulerStatusLabel: Record<AishaSchedulerStatus, string> = {
  [AishaSchedulerStatus.Draft]: "Draft",
  [AishaSchedulerStatus.Scheduled]: "Scheduled",
  [AishaSchedulerStatus.Published]: "Published",
  [AishaSchedulerStatus.Blocked]: "Blocked",
  [AishaSchedulerStatus.Failed]: "Failed",
};

export interface AishaAIContent {
  bentoAIContentId: number;
  textContent: string;
  mediaUrl: string;
  referenceImageUrl: string;
  contentType: number;
  triggeredFrom: number;
  userPrompt: string;
  promptThatGeneratedThisPost: string;
  sentimentAnalysisJson: string;
  postSentiment: string;
  engagementScore: number;
  brandMode: boolean;
  requestId: string;
  userId: number;
  userEmail: string;
  schedulerStatus: number;
  schedulerPlatform: string;
  schedulerWhenToPublish: string;
  createdAt: string;
}

export interface AishaAIContentsParams {
  UserId?: number;
  Email?: string;
  ContentType?: number;
  TriggeredFrom?: number;
  SchedulerStatus?: number;
  BrandMode?: boolean;
  StartDate?: string;
  EndDate?: string;
  PageNumber: number;
  PageSize: number;
}

export interface AishaAIContentsPagination {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}
