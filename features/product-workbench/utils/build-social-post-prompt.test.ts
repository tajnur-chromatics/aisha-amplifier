import { describe, expect, it } from "vitest";
import { MediaType } from "../types";
import { buildSocialPostPrompt } from "./build-social-post-prompt";

const baseInput = {
  productUrl: "https://cdn.test/product.png",
  platform: "instagram-square" as const,
  style: "auto" as const,
};

describe("buildSocialPostPrompt", () => {
  it("returns prompt and a single product reference for minimum input", () => {
    const { prompt, references } = buildSocialPostPrompt(baseInput);
    expect(prompt).toContain("@image1");
    expect(prompt).not.toContain("@image2");
    expect(references).toEqual([{ type: MediaType.Image, url: baseInput.productUrl }]);
  });

  it("orders references: product, then extras", () => {
    const { references } = buildSocialPostPrompt({
      ...baseInput,
      extraUrls: ["https://cdn.test/a.png", "https://cdn.test/b.png"],
    });
    expect(references).toEqual([
      { type: MediaType.Image, url: "https://cdn.test/product.png" },
      { type: MediaType.Image, url: "https://cdn.test/a.png" },
      { type: MediaType.Image, url: "https://cdn.test/b.png" },
    ]);
  });

  it("numbers extras starting at @image2", () => {
    const { prompt } = buildSocialPostPrompt({
      ...baseInput,
      extraUrls: ["https://cdn.test/a.png", "https://cdn.test/b.png", "https://cdn.test/c.png"],
    });
    expect(prompt).toContain("@image2, @image3, @image4");
    expect(prompt).not.toContain("@image5");
  });

  it("renders aspect-ratio-specific composition hint per platform", () => {
    const { prompt: square } = buildSocialPostPrompt({ ...baseInput, platform: "instagram-square" });
    expect(square).toContain("Center the product with balanced negative space");
    expect(square).toContain("1:1");

    const { prompt: story } = buildSocialPostPrompt({ ...baseInput, platform: "instagram-story" });
    expect(story).toContain("vertical stack composition");
    expect(story).toContain("9:16");

    const { prompt: facebook } = buildSocialPostPrompt({ ...baseInput, platform: "facebook" });
    expect(facebook).toContain("horizontal split or wide landscape");
    expect(facebook).toContain("1.91:1");

    const { prompt: pinterest } = buildSocialPostPrompt({ ...baseInput, platform: "pinterest" });
    expect(pinterest).toContain("tall portrait composition");
    expect(pinterest).toContain("2:3");
  });

  it("renders each non-auto style preset", () => {
    const presets: Array<["splash" | "minimal" | "bold" | "editorial" | "lifestyle" | "luxe", string]> = [
      ["splash", "Dynamic commercial hero"],
      ["minimal", "Minimal commercial"],
      ["bold", "Bold commercial"],
      ["editorial", "Editorial magazine ad"],
      ["lifestyle", "Vibrant lifestyle commercial"],
      ["luxe", "Premium luxe commercial"],
    ];
    for (const [style, snippet] of presets) {
      const { prompt } = buildSocialPostPrompt({ ...baseInput, style });
      expect(prompt).toContain(snippet);
    }
  });

  it("includes trimmed direction when provided", () => {
    const { prompt } = buildSocialPostPrompt({ ...baseInput, direction: "  hero shot with sun glow  " });
    expect(prompt).toContain("Additional user direction: hero shot with sun glow.");
  });

  it("omits direction line when empty or whitespace", () => {
    const { prompt } = buildSocialPostPrompt({ ...baseInput, direction: "   " });
    expect(prompt).not.toContain("Additional user direction");
  });

  it("explicitly forbids fake promotional badges and overlay text", () => {
    const { prompt } = buildSocialPostPrompt(baseInput);
    expect(prompt).toContain("fake promotional badges");
    expect(prompt).toContain("Sale");
    expect(prompt).toContain("NEW");
  });

  it("treats undefined extraUrls as empty array", () => {
    const { references } = buildSocialPostPrompt({ ...baseInput, extraUrls: undefined });
    expect(references).toHaveLength(1);
  });
});
