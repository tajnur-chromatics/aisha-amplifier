/**
 * Audience Definition Types
 * Defines the structure for target audience configuration
 */

export type AgeRange =
  | "13-17"
  | "18-24"
  | "25-34"
  | "35-44"
  | "45-54"
  | "55-64"
  | "65+";

export type GenderFocus =
  | "All"
  | "Male"
  | "Female"
  | "Other";

export type LocationType =
  | "Global"
  | "Country"
  | "Region"
  | "City";

export type ContentPreferenceType =
  | "Educational"
  | "Entertaining"
  | "Inspirational"
  | "Promotional";

export type ContentFormatType =
  | "Video"
  | "Images"
  | "Text"
  | "Stories"
  | "Reels"
  | "Polls";

export type EngagementStyle =
  | "Comments"
  | "Shares"
  | "Likes"
  | "DirectMessages"
  | "Saves";

export interface GeographicLocation {
  type: LocationType;
  value: string;
  priority?: number;
}

export interface ActiveTimeSlot {
  day: string;
  startHour: number;
  endHour: number;
}

export interface AudienceDefinition {
  audienceDefinitionId?: number;
  userId?: number;
  userPageTokenId: number;

  // Demographics
  ageRanges: AgeRange[];
  primaryAgeRange?: AgeRange;
  genderFocus: GenderFocus;
  locations: GeographicLocation[];

  // Psychographics
  interests: string[];
  painPoints: string;
  goalsAspirations: string;

  // Behavioral
  activeTimeSlots: ActiveTimeSlot[];
  contentPreferences: ContentPreferenceType[];
  contentFormats: ContentFormatType[];
  engagementStyles: EngagementStyle[];

  // Persona Summary
  personaName?: string;
  personaOneLiner?: string;
  personaDescription: string;

  // Metadata
  isActive: boolean;
  createdAtUtc?: string;
  updatedAtUtc?: string;
}

export interface CreateAudienceDefinitionRequest {
  userPageTokenId: number;
  ageRanges: AgeRange[];
  primaryAgeRange?: AgeRange;
  genderFocus: GenderFocus;
  locations: GeographicLocation[];
  interests: string[];
  painPoints: string;
  goalsAspirations: string;
  activeTimeSlots: ActiveTimeSlot[];
  contentPreferences: ContentPreferenceType[];
  contentFormats: ContentFormatType[];
  engagementStyles: EngagementStyle[];
  personaName?: string;
  personaOneLiner?: string;
  personaDescription: string;
  isActive: boolean;
}

export interface UpdateAudienceDefinitionRequest extends CreateAudienceDefinitionRequest {
  audienceDefinitionId: number;
}

export interface AudienceDefinitionResponse {
  id: number;
  data: AudienceDefinition | null;
  isSuccess: boolean;
  message: string;
}

export type AudienceDefinitionsResponse = AudienceDefinition[];

// Form-specific types
export interface AudienceFormValues {
  ageRanges: AgeRange[];
  primaryAgeRange?: AgeRange;
  genderFocus: GenderFocus;
  locations: GeographicLocation[];
  interests: string[];
  painPoints: string;
  goalsAspirations: string;
  activeTimeSlots: ActiveTimeSlot[];
  contentPreferences: ContentPreferenceType[];
  contentFormats: ContentFormatType[];
  engagementStyles: EngagementStyle[];
  personaName?: string;
  personaOneLiner?: string;
  personaDescription: string;
  isActive: boolean;
}
