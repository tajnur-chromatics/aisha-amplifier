import { describe, expect, it } from "vitest";
import { MediaType } from "../types";
import { buildHandheldUgcPrompt } from "./build-handheld-ugc-prompt";

const baseInput = {
  productUrl: "https://cdn.test/product.png",
  setting: "auto" as const,
  skinTone: "auto" as const,
  composition: "auto" as const,
};

describe("buildHandheldUgcPrompt", () => {
  it("returns prompt and a single product reference for minimum input", () => {
    const { prompt, references } = buildHandheldUgcPrompt(baseInput);
    expect(prompt).toContain("@image1");
    expect(prompt).not.toContain("@image2");
    expect(references).toEqual([{ type: MediaType.Image, url: baseInput.productUrl }]);
  });

  it("orders references: product, ref, then extras", () => {
    const { references } = buildHandheldUgcPrompt({
      ...baseInput,
      refUrl: "https://cdn.test/ref.png",
      extraUrls: ["https://cdn.test/a.png", "https://cdn.test/b.png"],
    });
    expect(references).toEqual([
      { type: MediaType.Image, url: "https://cdn.test/product.png" },
      { type: MediaType.Image, url: "https://cdn.test/ref.png" },
      { type: MediaType.Image, url: "https://cdn.test/a.png" },
      { type: MediaType.Image, url: "https://cdn.test/b.png" },
    ]);
  });

  it("numbers extras starting at @image2 when no ref", () => {
    const { prompt } = buildHandheldUgcPrompt({
      ...baseInput,
      extraUrls: ["https://cdn.test/a.png", "https://cdn.test/b.png"],
    });
    expect(prompt).toContain("@image2, @image3");
    expect(prompt).not.toContain("@image4");
  });

  it("numbers extras starting at @image3 when ref present", () => {
    const { prompt } = buildHandheldUgcPrompt({
      ...baseInput,
      refUrl: "https://cdn.test/ref.png",
      extraUrls: ["https://cdn.test/a.png"],
    });
    expect(prompt).toContain("@image2 is a reference");
    expect(prompt).toContain("@image3");
  });

  it("uses anatomically correct hand wording (five digits, not six)", () => {
    const { prompt } = buildHandheldUgcPrompt(baseInput);
    expect(prompt).toContain("four fingers and one thumb (five digits total)");
    expect(prompt).not.toContain("five fingers and one thumb");
  });

  it("falls back to direction-described setting when custom without ref", () => {
    const { prompt } = buildHandheldUgcPrompt({ ...baseInput, setting: "custom" });
    expect(prompt).toContain("a custom setting as described in the user direction");
  });

  it("ref overrides preset setting language when present", () => {
    const { prompt } = buildHandheldUgcPrompt({
      ...baseInput,
      setting: "cafe",
      refUrl: "https://cdn.test/ref.png",
    });
    expect(prompt).toContain("draw inspiration from @image2");
    expect(prompt).not.toContain("a cozy cafe table");
  });

  it("includes trimmed direction when provided", () => {
    const { prompt } = buildHandheldUgcPrompt({ ...baseInput, direction: "  hold the cap from the side  " });
    expect(prompt).toContain("Additional user direction: hold the cap from the side.");
  });

  it("omits direction line when empty or whitespace", () => {
    const { prompt } = buildHandheldUgcPrompt({ ...baseInput, direction: "   " });
    expect(prompt).not.toContain("Additional user direction");
  });

  it("renders specific setting copy for each non-auto preset", () => {
    const presets: Array<["bathroom" | "outdoor" | "desk" | "kitchen" | "cafe", string]> = [
      ["bathroom", "brightly lit bathroom"],
      ["outdoor", "sunny outdoor street"],
      ["desk", "messy creator desk"],
      ["kitchen", "clean home kitchen"],
      ["cafe", "cozy cafe table"],
    ];
    for (const [setting, snippet] of presets) {
      const { prompt } = buildHandheldUgcPrompt({ ...baseInput, setting });
      expect(prompt).toContain(snippet);
    }
  });

  it("renders each composition preset", () => {
    const { prompt: closeup } = buildHandheldUgcPrompt({ ...baseInput, composition: "closeup" });
    expect(closeup).toContain("close-up at arm's length");
    const { prompt: wide } = buildHandheldUgcPrompt({ ...baseInput, composition: "wide" });
    expect(wide).toContain("wider framing");
    const { prompt: flatlay } = buildHandheldUgcPrompt({ ...baseInput, composition: "flatlay" });
    expect(flatlay).toContain("top-down flatlay");
  });

  it("renders each non-auto skin tone", () => {
    const tones: Array<["light" | "medium" | "olive" | "brown" | "dark", string]> = [
      ["light", "light skin tone"],
      ["medium", "medium skin tone"],
      ["olive", "olive skin tone"],
      ["brown", "brown skin tone"],
      ["dark", "dark skin tone"],
    ];
    for (const [skinTone, snippet] of tones) {
      const { prompt } = buildHandheldUgcPrompt({ ...baseInput, skinTone });
      expect(prompt).toContain(snippet);
    }
  });

  it("treats undefined extraUrls as empty array", () => {
    const { references } = buildHandheldUgcPrompt({ ...baseInput, extraUrls: undefined });
    expect(references).toHaveLength(1);
  });
});
