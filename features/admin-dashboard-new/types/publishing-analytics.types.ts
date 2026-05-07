// Publishing Analytics Types

export interface PublishingAnalyticsGeneratedByType {
  imagesGenerated: number;
  postsGenerated: number;
  reelsGenerated: number;
}

export interface PublishingAnalyticsGeneration {
  totalGenerated: number;
  generatedByType: PublishingAnalyticsGeneratedByType;
  generatedPublished: number;
  generatedNotPublished: number;
}

export interface PublishingAnalyticsPlatformStats {
  totalPublished: number;
  imagesPublished: number;
  postsPublished: number;
  reelsPublished: number;
}

export interface PublishingAnalyticsPublishing {
  totalPublished: number;
  publishSuccessRate: number;
  facebook: PublishingAnalyticsPlatformStats;
  instagram: PublishingAnalyticsPlatformStats;
  tikTok: PublishingAnalyticsPlatformStats;
}

export interface PublishingAnalyticsScheduler {
  scheduledPublishesCreated: number;
  scheduledExecutedSuccessfully: number;
  scheduledFailedOrMissed: number;
  publishNowCount: number;
  schedulerSuccessRate: number;
}

export interface PublishingAnalyticsErrorByPlatform {
  facebookErrors: number;
  instagramErrors: number;
  tikTokErrors: number;
}

export interface PublishingAnalyticsErrorByReason {
  tokenExpired: number;
  invalidMedia: number;
  apiRateLimit: number;
  unknown: number;
}

export interface PublishingAnalyticsErrors {
  totalPublishingErrors: number;
  errorByPlatform: PublishingAnalyticsErrorByPlatform;
  errorByReason: PublishingAnalyticsErrorByReason;
}

export interface PublishingAnalyticsResponse {
  generation: PublishingAnalyticsGeneration;
  publishing: PublishingAnalyticsPublishing;
  scheduler: PublishingAnalyticsScheduler;
  errors: PublishingAnalyticsErrors;
}

export interface PublishingAnalyticsParams {
  startDate?: string;
  endDate?: string;
  platform?: string;
  contentType?: string;
}