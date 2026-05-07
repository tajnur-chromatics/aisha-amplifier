import { describe, expect, it } from "vitest";
import type { ChatMention } from "@/types/reel-wizard";
import { buildMessagePayload, extractDisplayContent } from "../message-payload";

describe("buildMessagePayload", () => {
  const mention: ChatMention = {
    id: 7,
    kind: "product",
    label: "Mug",
    clip_source: "brand_asset",
    thumbnailUrl: "https://x/y.jpg",
  };

  it("encodes a numeric brandId verbatim", () => {
    const out = JSON.parse(buildMessagePayload("hello", 42, true));
    expect(out).toEqual({ message: "hello", brandId: 42, brandMode: true });
  });

  it("parses a string brandId to a number", () => {
    const out = JSON.parse(buildMessagePayload("hi", "42", false));
    expect(out.brandId).toBe(42);
    expect(out.brandMode).toBe(false);
  });

  it("defaults brandMode to true when omitted", () => {
    const out = JSON.parse(buildMessagePayload("hi", 1));
    expect(out.brandMode).toBe(true);
  });

  it("omits mentions when undefined", () => {
    const out = JSON.parse(buildMessagePayload("hi", 1));
    expect(out.mentions).toBeUndefined();
  });

  it("omits mentions when empty array", () => {
    const out = JSON.parse(buildMessagePayload("hi", 1, true, []));
    expect(out.mentions).toBeUndefined();
  });

  it("includes mentions when provided", () => {
    const out = JSON.parse(buildMessagePayload("hi", 1, true, [mention]));
    expect(out.mentions).toEqual([mention]);
  });

  it("handles a non-numeric string brandId by emitting NaN", () => {
    const out = JSON.parse(buildMessagePayload("hi", "abc", true));
    // parseInt("abc", 10) === NaN; JSON.stringify renders it as null.
    expect(out.brandId).toBeNull();
  });
});

describe("extractDisplayContent", () => {
  it("returns the message field for new-shape JSON", () => {
    const json = JSON.stringify({ message: "hello", brandId: 1 });
    expect(extractDisplayContent(json)).toBe("hello");
  });

  it("returns the prompt field for legacy-shape JSON", () => {
    const json = JSON.stringify({ prompt: "legacy text", userPageTokenId: 9 });
    expect(extractDisplayContent(json)).toBe("legacy text");
  });

  it("returns the raw string when not JSON", () => {
    expect(extractDisplayContent("not json at all")).toBe("not json at all");
  });

  it("returns the raw string when JSON has neither message nor prompt", () => {
    const json = JSON.stringify({ other: "field" });
    expect(extractDisplayContent(json)).toBe(json);
  });

  it("returns the raw string for malformed JSON", () => {
    expect(extractDisplayContent("{not valid")).toBe("{not valid");
  });

  it("returns the raw string when JSON is a non-object primitive", () => {
    expect(extractDisplayContent("123")).toBe("123");
  });

  it("returns the raw string when message is not a string", () => {
    const json = JSON.stringify({ message: 5 });
    expect(extractDisplayContent(json)).toBe(json);
  });
});
