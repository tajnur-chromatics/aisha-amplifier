import { z } from "zod";
import type {
  AgeRange,
  GenderFocus,
  LocationType,
  ContentPreferenceType,
  ContentFormatType,
  EngagementStyle,
} from "../types";

// Enum schemas
const ageRangeSchema = z.enum([
  "13-17",
  "18-24",
  "25-34",
  "35-44",
  "45-54",
  "55-64",
  "65+",
] as const);

const genderFocusSchema = z.enum([
  "All",
  "Male",
  "Female",
  "Other",
] as const);

const locationTypeSchema = z.enum([
  "Global",
  "Country",
  "Region",
  "City",
] as const);

const contentPreferenceSchema = z.enum([
  "Educational",
  "Entertaining",
  "Inspirational",
  "Promotional",
] as const);

const contentFormatSchema = z.enum([
  "Video",
  "Images",
  "Text",
  "Stories",
  "Reels",
  "Polls",
] as const);

const engagementStyleSchema = z.enum([
  "Comments",
  "Shares",
  "Likes",
  "DirectMessages",
  "Saves",
] as const);

// Location schema
const geographicLocationSchema = z.object({
  type: locationTypeSchema,
  value: z.string().min(1, "Location value is required"),
  priority: z.number().optional(),
});

// Active time slot schema
const activeTimeSlotSchema = z.object({
  day: z.string().min(1, "Day is required"),
  startHour: z.number().min(0).max(23),
  endHour: z.number().min(0).max(23),
});

// Main validation schema
export const audienceDefinitionSchema = z
  .object({
    ageRanges: z
      .array(ageRangeSchema)
      .min(1, "At least one age range is required"),
    primaryAgeRange: ageRangeSchema.optional(),
    genderFocus: genderFocusSchema.default("All"),
    locations: z
      .array(geographicLocationSchema)
      .min(1, "At least one location is required"),
    interests: z
      .array(z.string())
      .min(1, "At least one interest is required"),
    painPoints: z
      .string()
      .min(10, "Please describe pain points (minimum 10 characters)"),
    goalsAspirations: z
      .string()
      .min(10, "Please describe goals and aspirations (minimum 10 characters)"),
    activeTimeSlots: z.array(activeTimeSlotSchema).default([]),
    contentPreferences: z
      .array(contentPreferenceSchema)
      .min(1, "At least one content preference is required"),
    contentFormats: z
      .array(contentFormatSchema)
      .min(1, "At least one content format is required"),
    engagementStyles: z
      .array(engagementStyleSchema)
      .min(1, "At least one engagement style is required"),
    personaName: z.string().optional(),
    personaOneLiner: z.string().optional(),
    personaDescription: z
      .string()
      .min(20, "Please provide a persona description (minimum 20 characters)"),
    isActive: z.boolean().default(true),
  })
  .refine(
    (data) => {
      // If primaryAgeRange is set, it must be in ageRanges
      if (data.primaryAgeRange) {
        return data.ageRanges.includes(data.primaryAgeRange);
      }
      return true;
    },
    {
      message: "Primary age range must be one of the selected age ranges",
      path: ["primaryAgeRange"],
    }
  )
  .refine(
    (data) => {
      // Validate time slots
      return data.activeTimeSlots.every(
        (slot) => slot.startHour < slot.endHour
      );
    },
    {
      message: "Start hour must be before end hour",
      path: ["activeTimeSlots"],
    }
  );

export type AudienceDefinitionFormValues = z.infer<
  typeof audienceDefinitionSchema
>;
