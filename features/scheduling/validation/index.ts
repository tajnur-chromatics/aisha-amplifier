import { z } from "zod";
import { formatDateForBackend } from "@/utils/date";

/**
 * Validation schema for scheduling a custom post
 *
 * Business Rules:
 * - Post: Only Facebook
 * - Image: Facebook or Instagram
 * - Reel: All platforms (Facebook, Instagram, TikTok)
 * - TikTok posts require userTikTokTokenId
 * - FB/Instagram posts require userPageTokenId
 * - Exactly one generator ID must be provided based on typeOfPost
 */
export const scheduleFormSchema = z.object({
  whenToPublish: z.date({
    required_error: "Schedule date and time is required",
    invalid_type_error: "Invalid date format",
  }).refine((date) => date > new Date(), {
    message: "Schedule time must be in the future",
  }),

  platformToPublish: z.enum(["instagram", "facebook", "tiktok"], {
    required_error: "Platform is required",
    invalid_type_error: "Invalid platform selected",
  }),

  typeOfPost: z.enum(["Image", "Post", "Reel"], {
    required_error: "Post type is required",
    invalid_type_error: "Invalid post type selected",
  }),

  generatorId: z.number({
    required_error: "Generator is required",
    invalid_type_error: "Invalid generator selected",
  }).positive("Please select a valid generator"),

  tokenId: z.number({
    required_error: "Account token is required",
    invalid_type_error: "Invalid account token selected",
  }).positive("Please select a valid account"),
}).superRefine((data, ctx) => {
  // Validate platform compatibility with post type
  if (data.typeOfPost === "Post" && data.platformToPublish !== "facebook") {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Post type is only available for Facebook",
      path: ["platformToPublish"],
    });
  }

  if (data.typeOfPost === "Image" && data.platformToPublish === "tiktok") {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Image posts are only available for Facebook and Instagram",
      path: ["platformToPublish"],
    });
  }

  // Note: Reel supports all platforms, no validation needed
});

/**
 * Inferred TypeScript type from the Zod schema
 */
export type ScheduleFormData = z.infer<typeof scheduleFormSchema>;

/**
 * Helper function to build CreateScheduleRequest from form data
 * Maps the simplified form data to the API request structure
 */
export const buildCreateScheduleRequest = (
  formData: ScheduleFormData
): {
  whenToPublish: string;
  platformToPublish: "instagram" | "facebook" | "tiktok";
  typeOfPost: "Image" | "Post" | "Reel";
  customImageGeneratorId?: number;
  customPostGeneratorId?: number;
  customReelGeneratorId?: number;
  userPageTokenId?: number;
  userTikTokTokenId?: number;
} => {
  const baseRequest = {
    whenToPublish: formatDateForBackend(formData.whenToPublish),
    platformToPublish: formData.platformToPublish,
    typeOfPost: formData.typeOfPost,
  };

  // Set the appropriate generator ID based on post type
  const generatorField =
    formData.typeOfPost === "Image" ? "customImageGeneratorId" :
    formData.typeOfPost === "Post" ? "customPostGeneratorId" :
    "customReelGeneratorId";

  // Set the appropriate token ID based on platform
  const tokenField =
    formData.platformToPublish === "tiktok" ? "userTikTokTokenId" : "userPageTokenId";

  return {
    ...baseRequest,
    [generatorField]: formData.generatorId,
    [tokenField]: formData.tokenId,
  };
};

/**
 * Helper function to build UpdateScheduleRequest from existing schedule and form data
 */
export const buildUpdateScheduleRequest = (
  scheduleId: number,
  formData: ScheduleFormData,
  existingSchedule: {
    appUserId: number;
    isPublished: boolean;
    publishedOn: string | null;
  }
): {
  customGeneratorPublishSchedulerId: number;
  whenToPublish: string;
  platformToPublish: "instagram" | "facebook" | "tiktok";
  typeOfPost: "Image" | "Post" | "Reel";
  customImageGeneratorId: number;
  customPostGeneratorId: number;
  customReelGeneratorId: number;
  userPageTokenId: number;
  userTikTokTokenId: number;
  isPublished: boolean;
  publishedOn: string | null;
  appUserId: number;
} => {
  // Determine which generator ID to use
  const imageId = formData.typeOfPost === "Image" ? formData.generatorId : 0;
  const postId = formData.typeOfPost === "Post" ? formData.generatorId : 0;
  const reelId = formData.typeOfPost === "Reel" ? formData.generatorId : 0;

  // Determine which token ID to use
  const pageTokenId = formData.platformToPublish !== "tiktok" ? formData.tokenId : 0;
  const tiktokTokenId = formData.platformToPublish === "tiktok" ? formData.tokenId : 0;

  return {
    customGeneratorPublishSchedulerId: scheduleId,
    whenToPublish: formatDateForBackend(formData.whenToPublish),
    platformToPublish: formData.platformToPublish,
    typeOfPost: formData.typeOfPost,
    customImageGeneratorId: imageId,
    customPostGeneratorId: postId,
    customReelGeneratorId: reelId,
    userPageTokenId: pageTokenId,
    userTikTokTokenId: tiktokTokenId,
    isPublished: existingSchedule.isPublished,
    publishedOn: existingSchedule.publishedOn,
    appUserId: existingSchedule.appUserId,
  };
};
