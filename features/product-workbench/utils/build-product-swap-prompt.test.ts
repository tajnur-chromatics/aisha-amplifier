import { describe, expect, it } from "vitest";
import { buildProductSwapPrompt } from "./build-product-swap-prompt";

describe("buildProductSwapPrompt", () => {
  it("includes @video1 reference", () => {
    const result = buildProductSwapPrompt(1);
    expect(result).toContain("@video1");
  });

  it("includes single image ref for imageCount=1", () => {
    const result = buildProductSwapPrompt(1);
    expect(result).toContain("@image1");
    expect(result).not.toContain("@image2");
  });

  it("includes all image refs for imageCount=5", () => {
    const result = buildProductSwapPrompt(5);
    expect(result).toContain("@image1");
    expect(result).toContain("@image2");
    expect(result).toContain("@image3");
    expect(result).toContain("@image4");
    expect(result).toContain("@image5");
  });

  it("lists image refs as comma-separated sequence", () => {
    const result = buildProductSwapPrompt(3);
    expect(result).toContain("@image1, @image2, @image3");
  });

  it("returns a non-empty string for imageCount=0", () => {
    const result = buildProductSwapPrompt(0);
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });

  it("does not include @image ref beyond imageCount", () => {
    const result = buildProductSwapPrompt(2);
    expect(result).not.toContain("@image3");
  });
});
