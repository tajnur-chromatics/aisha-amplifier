import { describe, expect, it } from "vitest";
import { getPostTypeOptions, POST_TYPE_OPTIONS, parsePostTypes } from "./index";

// ---------------------------------------------------------------------------
// getPostTypeOptions
// ---------------------------------------------------------------------------

describe("getPostTypeOptions", () => {
  const allEnabled = POST_TYPE_OPTIONS.map((opt) => ({ ...opt, disabled: false }));

  it("returns all enabled when called with undefined", () => {
    expect(getPostTypeOptions(undefined)).toEqual(allEnabled);
  });

  it("returns all enabled when called with null", () => {
    expect(getPostTypeOptions(null)).toEqual(allEnabled);
  });

  it("returns all enabled when called with an empty string", () => {
    expect(getPostTypeOptions("")).toEqual(allEnabled);
  });

  it("disables text for INSTAGRAM (case-insensitive)", () => {
    const result = getPostTypeOptions("INSTAGRAM");
    expect(result.find((o) => o.value === "text")?.disabled).toBe(true);
    expect(result.find((o) => o.value === "image")?.disabled).toBe(false);
    expect(result.find((o) => o.value === "reel")?.disabled).toBe(false);
  });

  it("disables text and image for tiktok (lowercase)", () => {
    const result = getPostTypeOptions("tiktok");
    expect(result.find((o) => o.value === "text")?.disabled).toBe(true);
    expect(result.find((o) => o.value === "image")?.disabled).toBe(true);
    expect(result.find((o) => o.value === "reel")?.disabled).toBe(false);
  });

  it("disables nothing for facebook", () => {
    expect(getPostTypeOptions("facebook")).toEqual(POST_TYPE_OPTIONS.map((opt) => ({ ...opt, disabled: false })));
  });

  it("disables nothing for an unknown platform (fallback)", () => {
    expect(getPostTypeOptions("unknown-platform")).toEqual(allEnabled);
  });

  it("disables text for instagram regardless of loginMethod", () => {
    const viaMeta = getPostTypeOptions("instagram", "meta");
    const direct = getPostTypeOptions("instagram", "instagram");
    const assertInstagram = (result: ReturnType<typeof getPostTypeOptions>) => {
      expect(result.find((o) => o.value === "text")?.disabled).toBe(true);
      expect(result.find((o) => o.value === "image")?.disabled).toBe(false);
      expect(result.find((o) => o.value === "reel")?.disabled).toBe(false);
    };
    assertInstagram(viaMeta);
    assertInstagram(direct);
  });

  it("still disables text and image for tiktok even with loginMethod meta", () => {
    // TikTok doesn't have a meta login path
    const result = getPostTypeOptions("tiktok", "tiktok");
    expect(result.find((o) => o.value === "text")?.disabled).toBe(true);
    expect(result.find((o) => o.value === "image")?.disabled).toBe(true);
    expect(result.find((o) => o.value === "reel")?.disabled).toBe(false);
  });

  it("ignores loginMethod when platform is facebook", () => {
    const result = getPostTypeOptions("facebook", "meta");
    expect(result.find((o) => o.value === "text")?.disabled).toBe(false);
    expect(result.find((o) => o.value === "image")?.disabled).toBe(false);
    expect(result.find((o) => o.value === "reel")?.disabled).toBe(false);
  });

  it("falls back to facebook capabilities when platform is undefined and loginMethod is meta", () => {
    const result = getPostTypeOptions(undefined, "meta");
    expect(result.find((o) => o.value === "text")?.disabled).toBe(false);
    expect(result.find((o) => o.value === "image")?.disabled).toBe(false);
    expect(result.find((o) => o.value === "reel")?.disabled).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// parsePostTypes
// ---------------------------------------------------------------------------

describe("parsePostTypes", () => {
  it("splits on commas", () => {
    expect(parsePostTypes("text,image,reel")).toEqual(["text", "image", "reel"]);
  });

  it("splits on pipe characters", () => {
    expect(parsePostTypes("text | image | reel")).toEqual(["text", "image", "reel"]);
  });

  it("handles a mix of , and | delimiters", () => {
    expect(parsePostTypes("text | image,reel")).toEqual(["text", "image", "reel"]);
  });

  it("deduplicates repeated values", () => {
    expect(parsePostTypes("text,image,reel,text")).toEqual(["text", "image", "reel"]);
  });

  it("normalises to lowercase", () => {
    expect(parsePostTypes("TEXT,Image")).toEqual(["text", "image"]);
  });

  it("drops values that are not valid post types", () => {
    expect(parsePostTypes("text,video,carousel,image")).toEqual(["text", "image"]);
  });

  it("returns an empty array when no valid values are present", () => {
    expect(parsePostTypes("video,carousel")).toEqual([]);
  });

  it("handles the backend format with spaces around pipes", () => {
    expect(parsePostTypes("text | image | reel,image,reel,text")).toEqual(["text", "image", "reel"]);
  });

  it("handles an empty string without throwing", () => {
    expect(parsePostTypes("")).toEqual([]);
  });
});
