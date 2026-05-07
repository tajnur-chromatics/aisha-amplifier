export enum AdvanceContentCreationRequestStatus {
  RequestCreated = 1,
  RequestSent = 2,
  ContentReceived = 3,
  Failed = 4,
}

export interface AdvanceContentCreationRequest {
  advanceContentCreationRequestId: number;
  targetDate: string;
  contentType: string;
  contentSubType: string;
  /** JSON string e.g. '{"Image":3,"Text":2}' */
  postType: string;
  platform: string;
  todaysPlan: string;
  targetAudience: string;
  advanceContentCreationRequestStatus: AdvanceContentCreationRequestStatus;
  error: string | null;
  userId: number;
  userPageTokenId: number;
  pageName: string;
}

export interface AdvanceContentCreationRequestParams {
  BrandId: number;
  Platform?: string;
  StartDate: string;
  EndDate: string;
  PageNumber?: number;
  PageSize?: number;
}

export interface CreateAdvanceContentRequest {
  userPageTokenId: number;
  platform: string;
  targetDate: string;
  postType: string;
  postingPlan: string;
}

export interface UpdateAdvanceContentRequest {
  advanceContentCreationRequestId: number;
  targetDate: string;
  postType: string;
  postingPlan: string;
}

export interface WeeklyPlanDayGroup {
  label: string;
  date: string;
  items: AdvanceContentCreationRequest[];
}
