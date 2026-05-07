/**
 * Schedule Validation Tests
 *
 * These test the platform-post type compatibility matrix and
 * the request builder functions that map form data to API shape.
 *
 * Why this matters:
 * - Wrong compatibility = user schedules a post on an unsupported platform,
 *   it silently fails at publish time, and they lose content.
 * - Wrong request mapping = wrong generator ID sent to backend,
 *   content published from the wrong template.
 */
import { buildCreateScheduleRequest, buildUpdateScheduleRequest, scheduleFormSchema } from "../index";

// Helper: create a valid future date (always 1 hour from now)
const futureDate = () => new Date(Date.now() + 60 * 60 * 1000);
const pastDate = () => new Date(Date.now() - 60 * 60 * 1000);

const validBase = {
  whenToPublish: futureDate(),
  generatorId: 1,
  tokenId: 1,
};

describe("scheduleFormSchema", () => {
  describe("platform-post type compatibility matrix", () => {
    // This matrix is the core business rule:
    // Post: Facebook only
    // Image: Facebook, Instagram (NOT TikTok)
    // Reel: All platforms

    it("allows Post on Facebook", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        typeOfPost: "Post",
        platformToPublish: "facebook",
      });
      expect(result.success).toBe(true);
    });

    it("rejects Post on Instagram", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        typeOfPost: "Post",
        platformToPublish: "instagram",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const platformError = result.error.issues.find((i) => i.path.includes("platformToPublish"));
        expect(platformError?.message).toBe("Post type is only available for Facebook");
      }
    });

    it("rejects Post on TikTok", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        typeOfPost: "Post",
        platformToPublish: "tiktok",
      });
      expect(result.success).toBe(false);
    });

    it("allows Image on Facebook", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        typeOfPost: "Image",
        platformToPublish: "facebook",
      });
      expect(result.success).toBe(true);
    });

    it("allows Image on Instagram", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        typeOfPost: "Image",
        platformToPublish: "instagram",
      });
      expect(result.success).toBe(true);
    });

    it("rejects Image on TikTok", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        typeOfPost: "Image",
        platformToPublish: "tiktok",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const platformError = result.error.issues.find((i) => i.path.includes("platformToPublish"));
        expect(platformError?.message).toBe("Image posts are only available for Facebook and Instagram");
      }
    });

    it("allows Reel on all platforms", () => {
      for (const platform of ["facebook", "instagram", "tiktok"] as const) {
        const result = scheduleFormSchema.safeParse({
          ...validBase,
          typeOfPost: "Reel",
          platformToPublish: platform,
        });
        expect(result.success).toBe(true);
      }
    });
  });

  describe("date validation", () => {
    it("rejects past dates", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        whenToPublish: pastDate(),
        typeOfPost: "Image",
        platformToPublish: "facebook",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const dateError = result.error.issues.find((i) => i.path.includes("whenToPublish"));
        expect(dateError?.message).toBe("Schedule time must be in the future");
      }
    });

    it("rejects non-date values", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        whenToPublish: "not-a-date",
        typeOfPost: "Image",
        platformToPublish: "facebook",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("required fields", () => {
    it("rejects missing platform", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        typeOfPost: "Image",
      });
      expect(result.success).toBe(false);
    });

    it("rejects zero or negative generatorId", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        typeOfPost: "Image",
        platformToPublish: "facebook",
        generatorId: 0,
      });
      expect(result.success).toBe(false);
    });

    it("rejects zero or negative tokenId", () => {
      const result = scheduleFormSchema.safeParse({
        ...validBase,
        typeOfPost: "Image",
        platformToPublish: "facebook",
        tokenId: -1,
      });
      expect(result.success).toBe(false);
    });
  });
});

describe("buildCreateScheduleRequest", () => {
  it("maps Image post to customImageGeneratorId", () => {
    const result = buildCreateScheduleRequest({
      whenToPublish: futureDate(),
      platformToPublish: "facebook",
      typeOfPost: "Image",
      generatorId: 42,
      tokenId: 7,
    });

    expect(result.customImageGeneratorId).toBe(42);
    expect(result.customPostGeneratorId).toBeUndefined();
    expect(result.customReelGeneratorId).toBeUndefined();
  });

  it("maps Post to customPostGeneratorId", () => {
    const result = buildCreateScheduleRequest({
      whenToPublish: futureDate(),
      platformToPublish: "facebook",
      typeOfPost: "Post",
      generatorId: 99,
      tokenId: 7,
    });

    expect(result.customPostGeneratorId).toBe(99);
    expect(result.customImageGeneratorId).toBeUndefined();
  });

  it("maps Reel to customReelGeneratorId", () => {
    const result = buildCreateScheduleRequest({
      whenToPublish: futureDate(),
      platformToPublish: "instagram",
      typeOfPost: "Reel",
      generatorId: 55,
      tokenId: 7,
    });

    expect(result.customReelGeneratorId).toBe(55);
  });

  it("maps TikTok to userTikTokTokenId", () => {
    const result = buildCreateScheduleRequest({
      whenToPublish: futureDate(),
      platformToPublish: "tiktok",
      typeOfPost: "Reel",
      generatorId: 1,
      tokenId: 88,
    });

    expect(result.userTikTokTokenId).toBe(88);
    expect(result.userPageTokenId).toBeUndefined();
  });

  it("maps Facebook/Instagram to userPageTokenId", () => {
    for (const platform of ["facebook", "instagram"] as const) {
      const result = buildCreateScheduleRequest({
        whenToPublish: futureDate(),
        platformToPublish: platform,
        typeOfPost: "Image",
        generatorId: 1,
        tokenId: 77,
      });

      expect(result.userPageTokenId).toBe(77);
      expect(result.userTikTokTokenId).toBeUndefined();
    }
  });

  it("formats date correctly for backend (YYYY-MM-DDTHH:mm:ss)", () => {
    const date = new Date("2026-06-15T14:30:00Z");
    const result = buildCreateScheduleRequest({
      whenToPublish: date,
      platformToPublish: "facebook",
      typeOfPost: "Post",
      generatorId: 1,
      tokenId: 1,
    });

    // Should be ISO format without Z and milliseconds
    expect(result.whenToPublish).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);
  });
});

describe("buildUpdateScheduleRequest", () => {
  const existingSchedule = {
    appUserId: 10,
    isPublished: false,
    publishedOn: null,
  };

  it("zeroes out non-matching generator IDs", () => {
    const result = buildUpdateScheduleRequest(
      1,
      {
        whenToPublish: futureDate(),
        platformToPublish: "facebook",
        typeOfPost: "Image",
        generatorId: 42,
        tokenId: 7,
      },
      existingSchedule,
    );

    expect(result.customImageGeneratorId).toBe(42);
    expect(result.customPostGeneratorId).toBe(0);
    expect(result.customReelGeneratorId).toBe(0);
  });

  it("zeroes out non-matching token IDs", () => {
    const result = buildUpdateScheduleRequest(
      1,
      {
        whenToPublish: futureDate(),
        platformToPublish: "tiktok",
        typeOfPost: "Reel",
        generatorId: 1,
        tokenId: 88,
      },
      existingSchedule,
    );

    expect(result.userTikTokTokenId).toBe(88);
    expect(result.userPageTokenId).toBe(0);
  });

  it("preserves existing schedule metadata", () => {
    const existing = {
      appUserId: 42,
      isPublished: true,
      publishedOn: "2026-01-01T00:00:00",
    };

    const result = buildUpdateScheduleRequest(
      999,
      {
        whenToPublish: futureDate(),
        platformToPublish: "facebook",
        typeOfPost: "Post",
        generatorId: 1,
        tokenId: 1,
      },
      existing,
    );

    expect(result.customGeneratorPublishSchedulerId).toBe(999);
    expect(result.appUserId).toBe(42);
    expect(result.isPublished).toBe(true);
    expect(result.publishedOn).toBe("2026-01-01T00:00:00");
  });
});
