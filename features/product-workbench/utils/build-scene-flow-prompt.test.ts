import { describe, expect, it } from "vitest";
import { buildSceneFlowPrompt } from "./build-scene-flow-prompt";

describe("buildSceneFlowPrompt", () => {
  it("always starts with @image1 as first waypoint", () => {
    const result = buildSceneFlowPrompt(2);
    expect(result).toContain("@image1");
  });

  it("includes all image refs for imageCount=2", () => {
    const result = buildSceneFlowPrompt(2);
    expect(result).toContain("@image1");
    expect(result).toContain("@image2");
    expect(result).not.toContain("@image3");
  });

  it("includes all image refs for imageCount=5", () => {
    const result = buildSceneFlowPrompt(5);
    expect(result).toContain("@image1");
    expect(result).toContain("@image2");
    expect(result).toContain("@image3");
    expect(result).toContain("@image4");
    expect(result).toContain("@image5");
  });

  it("lists image refs as comma-separated sequence", () => {
    const result = buildSceneFlowPrompt(3);
    expect(result).toContain("@image1, @image2, @image3");
  });

  it("instructs chronological order", () => {
    const result = buildSceneFlowPrompt(2);
    expect(result.toLowerCase()).toContain("chronological order");
  });

  it("does not include @image ref beyond imageCount", () => {
    const result = buildSceneFlowPrompt(3);
    expect(result).not.toContain("@image4");
  });

  it("returns a non-empty string for imageCount=0", () => {
    const result = buildSceneFlowPrompt(0);
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });
});
