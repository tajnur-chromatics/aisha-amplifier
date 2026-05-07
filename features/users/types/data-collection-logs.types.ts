export enum DataCollectionStatus {
  Started = 1,
  Completed = 2,
  Failed = 3,
  Skipped = 4,
}

export const DataCollectionStatusLabel: Record<DataCollectionStatus, string> = {
  [DataCollectionStatus.Started]: "Started",
  [DataCollectionStatus.Completed]: "Completed",
  [DataCollectionStatus.Failed]: "Failed",
  [DataCollectionStatus.Skipped]: "Skipped",
};

export enum ProcessCategory {
  PagePreference = 1,
  UserAiPersona = 2,
  WeeklyPlan = 3,
  BrandPlan = 4,
  MediaDescription = 5,
  Analysis = 6,
  AssetProcessing = 7,
  AdvanceContentGeneration = 8,
  ContentTopUp = 9,
  PostProcess = 10,
}

export const ProcessCategoryLabel: Record<ProcessCategory, string> = {
  [ProcessCategory.PagePreference]: "Page Preference",
  [ProcessCategory.UserAiPersona]: "User AI Persona",
  [ProcessCategory.WeeklyPlan]: "Weekly Plan",
  [ProcessCategory.BrandPlan]: "Brand Plan",
  [ProcessCategory.MediaDescription]: "Media Description",
  [ProcessCategory.Analysis]: "Analysis",
  [ProcessCategory.AssetProcessing]: "Asset Processing",
  [ProcessCategory.AdvanceContentGeneration]: "Advance Content Generation",
  [ProcessCategory.ContentTopUp]: "Content Top Up",
  [ProcessCategory.PostProcess]: "Post Process",
};

export enum AdminActionType {
  NoAction = 1,
  ManualSync = 2,
  ForceReprocess = 3,
  RetryFailed = 4,
  BulkProcess = 5,
}

export const AdminActionTypeLabel: Record<AdminActionType, string> = {
  [AdminActionType.NoAction]: "No Action",
  [AdminActionType.ManualSync]: "Manual Sync",
  [AdminActionType.ForceReprocess]: "Force Reprocess",
  [AdminActionType.RetryFailed]: "Retry Failed",
  [AdminActionType.BulkProcess]: "Bulk Process",
};

export interface UserDataCollectionLogDto {
  userDataCollectionLogId: number;
  userId: number;
  userPageTokenId: number;
  userSocialTokenId: number;
  brandId: number;
  platform: string;
  processName: string;
  processCategory: number;
  status: number;
  errorMessage: string | null;
  stackTrace: string | null;
  innerExceptionMessage: string | null;
  startedAt: string;
  endedAt: string;
  durationInMilliseconds: number;
  isAdminTriggered: boolean;
  adminUserId: number | null;
  adminActionType: number;
  adminNotes: string | null;
  metadata: string | null;
  correlationId: string | null;
  createdAt: string;
}

export interface DataCollectionLogsParams {
  UserId: number;
  UserPageTokenId?: number;
  BrandId?: number;
  Platform?: string;
  ProcessName?: string;
  Status?: string;
  StartDate?: string;
  EndDate?: string;
  IsAdminTriggered?: string;
  CorrelationId?: string;
  PageNumber: number;
  PageSize: number;
}

export interface DataCollectionLogsPagination {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}
