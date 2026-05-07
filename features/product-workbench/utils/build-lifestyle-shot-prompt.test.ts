import { describe, expect, it } from "vitest";
import { MediaType } from "../types";
import { buildLifestyleShotPrompt } from "./build-lifestyle-shot-prompt";

const baseInput = {
  productUrl: "https://cdn.test/product.png",
  vibe: "auto" as const,
  lighting: "auto" as const,
};

describe("buildLifestyleShotPrompt", () => {
  it("returns prompt and a single product reference for minimum input", () => {
    const { prompt, references } = buildLifestyleShotPrompt(baseInput);
    expect(prompt).toContain("@image1");
    expect(prompt).not.toContain("@image2");
    expect(references).toEqual([{ type: MediaType.Image, url: baseInput.productUrl }]);
  });

  it("orders references: product, scene, then extras", () => {
    const { references } = buildLifestyleShotPrompt({
      ...baseInput,
      sceneUrl: "https://cdn.test/scene.png",
      extraUrls: ["https://cdn.test/a.png", "https://cdn.test/b.png"],
    });
    expect(references).toEqual([
      { type: MediaType.Image, url: "https://cdn.test/product.png" },
      { type: MediaType.Image, url: "https://cdn.test/scene.png" },
      { type: MediaType.Image, url: "https://cdn.test/a.png" },
      { type: MediaType.Image, url: "https://cdn.test/b.png" },
    ]);
  });

  it("numbers extras starting at @image2 when no scene", () => {
    const { prompt } = buildLifestyleShotPrompt({
      ...baseInput,
      extraUrls: ["https://cdn.test/a.png", "https://cdn.test/b.png"],
    });
    expect(prompt).toContain("@image2, @image3");
    expect(prompt).not.toContain("@image4");
  });

  it("numbers extras starting at @image3 when scene present", () => {
    const { prompt } = buildLifestyleShotPrompt({
      ...baseInput,
      sceneUrl: "https://cdn.test/scene.png",
      extraUrls: ["https://cdn.test/a.png"],
    });
    expect(prompt).toContain("@image2 is the lifestyle scene");
    expect(prompt).toContain("@image3");
  });

  it("scene image overrides preset vibe language", () => {
    const { prompt } = buildLifestyleShotPrompt({
      ...baseInput,
      vibe: "cafe",
      sceneUrl: "https://cdn.test/scene.png",
    });
    expect(prompt).toContain("scene overrides any preset vibe");
    expect(prompt).not.toContain("sun-warmed cafe table");
  });

  it("scene image overrides lighting preset", () => {
    const { prompt } = buildLifestyleShotPrompt({
      ...baseInput,
      lighting: "golden",
      sceneUrl: "https://cdn.test/scene.png",
    });
    expect(prompt).toContain("Match the scene's lighting");
    expect(prompt).not.toContain("golden-hour");
  });

  it("uses moderate DOF for open scene vibes (outdoor/gym) without scene image", () => {
    const { prompt: outdoor } = buildLifestyleShotPrompt({ ...baseInput, vibe: "outdoor" });
    expect(outdoor).toContain("moderate depth of field");
    const { prompt: gym } = buildLifestyleShotPrompt({ ...baseInput, vibe: "gym" });
    expect(gym).toContain("moderate depth of field");
  });

  it("uses shallow DOF for indoor vibes without scene image", () => {
    const { prompt: cafe } = buildLifestyleShotPrompt({ ...baseInput, vibe: "cafe" });
    expect(cafe).toContain("shallow depth of field");
  });

  it("renders specific vibe copy for each non-auto preset", () => {
    const presets: Array<["cafe" | "home" | "outdoor" | "gym" | "office", string]> = [
      ["cafe", "sun-warmed cafe table"],
      ["home", "tasteful home interior"],
      ["outdoor", "outdoor natural setting"],
      ["gym", "modern gym or fitness studio"],
      ["office", "clean creative workspace"],
    ];
    for (const [vibe, snippet] of presets) {
      const { prompt } = buildLifestyleShotPrompt({ ...baseInput, vibe });
      expect(prompt).toContain(snippet);
    }
  });

  it("renders each non-auto lighting preset", () => {
    const presets: Array<["natural" | "golden" | "soft-indoor" | "studio", string]> = [
      ["natural", "soft natural daylight"],
      ["golden", "warm golden-hour"],
      ["soft-indoor", "diffused soft indoor"],
      ["studio", "controlled studio lighting"],
    ];
    for (const [lighting, snippet] of presets) {
      const { prompt } = buildLifestyleShotPrompt({ ...baseInput, lighting });
      expect(prompt).toContain(snippet);
    }
  });

  it("custom vibe falls back to direction-described scene", () => {
    const { prompt } = buildLifestyleShotPrompt({ ...baseInput, vibe: "custom" });
    expect(prompt).toContain("custom lifestyle scene matching the user's direction");
  });

  it("includes trimmed direction when provided", () => {
    const { prompt } = buildLifestyleShotPrompt({ ...baseInput, direction: "  morning steam beside it  " });
    expect(prompt).toContain("Additional user direction: morning steam beside it.");
  });

  it("omits direction line when empty or whitespace", () => {
    const { prompt } = buildLifestyleShotPrompt({ ...baseInput, direction: "   " });
    expect(prompt).not.toContain("Additional user direction");
  });

  it("treats undefined extraUrls as empty array", () => {
    const { references } = buildLifestyleShotPrompt({ ...baseInput, extraUrls: undefined });
    expect(references).toHaveLength(1);
  });
});
