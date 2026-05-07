/**
 * Target Audience Types
 * Defines the structure for target audience configuration
 */

export interface TargetAudience {
  targetAudienceId: number;
  ageRange?: string;
  gender?: string;
  location?: string;
  language?: string;
  ethnicityOrCulture?: string;
  occupationOrIndustry?: string;
  educationLevel?: string;
  interests?: string;
  valuesOrBeliefs?: string;
  incomeRange?: string;
  buyingBehavior?: string;
  relationshipStatus?: string;
  lifestyle?: string;
  platformPreference?: string;
  deviceUsage?: string;
  personaSummary?: string;
}

export interface CreateTargetAudienceRequest {
  ageRange?: string;
  gender?: string;
  location?: string;
  language?: string;
  ethnicityOrCulture?: string;
  occupationOrIndustry?: string;
  educationLevel?: string;
  interests?: string;
  valuesOrBeliefs?: string;
  incomeRange?: string;
  buyingBehavior?: string;
  relationshipStatus?: string;
  lifestyle?: string;
  platformPreference?: string;
  deviceUsage?: string;
  personaSummary?: string;
}

export interface UpdateTargetAudienceRequest extends CreateTargetAudienceRequest {
  targetAudienceId: number;
}

export interface TargetAudienceResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export interface PaginationMetadata {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface TargetAudienceListResponse {
  items: TargetAudience[];
  pagination: PaginationMetadata;
}
