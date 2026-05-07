import { describe, expect, it } from "vitest";
import type { AgentProgressStep, AgentUiAction } from "@/types/aisha-chat";
import { parseRecap } from "../confirmation-card";
import { resolvePickerType } from "../picker-host";

function step(uiAction: AgentUiAction | undefined, data: unknown): AgentProgressStep {
  return { stepIndex: 0, step: "x", uiAction, data };
}

describe("resolvePickerType", () => {
  it("returns null when uiAction is missing", () => {
    expect(resolvePickerType({ stepIndex: 0, step: "x" })).toBeNull();
  });

  it("returns the explicit snake_case picker_type", () => {
    const ui: AgentUiAction = { type: "asset_picker", entity_id: null, picker_type: "audio" };
    expect(resolvePickerType(step(ui, {}))).toBe("audio");
  });

  it("returns the camelCase pickerType when snake_case is absent", () => {
    const ui: AgentUiAction = { type: "asset_picker", entity_id: null, pickerType: "clip" };
    expect(resolvePickerType(step(ui, {}))).toBe("clip");
  });

  it("returns hook when uiAction.type is hook_picker", () => {
    const ui: AgentUiAction = { type: "hook_picker", entity_id: null };
    expect(resolvePickerType(step(ui, { hooks: [] }))).toBe("hook");
  });

  it("falls back to clips array shape", () => {
    const ui: AgentUiAction = { type: "asset_picker", entity_id: null };
    expect(resolvePickerType(step(ui, { clips: [{ id: 1 }] }))).toBe("clip");
  });

  it("falls back to hooks array shape", () => {
    const ui: AgentUiAction = { type: "asset_picker", entity_id: null };
    expect(resolvePickerType(step(ui, { hooks: ["a"] }))).toBe("hook");
  });

  it("uses data.asset_type case-insensitively", () => {
    const ui: AgentUiAction = { type: "asset_picker", entity_id: null };
    expect(resolvePickerType(step(ui, { asset_type: "Product" }))).toBe("product");
    expect(resolvePickerType(step(ui, { asset_type: "AVATAR" }))).toBe("avatar");
    expect(resolvePickerType(step(ui, { asset_type: "audio" }))).toBe("audio");
  });

  it("defaults to product when only an assets array is present", () => {
    const ui: AgentUiAction = { type: "asset_picker", entity_id: null };
    expect(resolvePickerType(step(ui, { assets: [{ id: 1 }] }))).toBe("product");
  });

  it("returns null when data is null", () => {
    const ui: AgentUiAction = { type: "asset_picker", entity_id: null };
    expect(resolvePickerType(step(ui, null))).toBeNull();
  });

  it("returns null when data is not an object", () => {
    const ui: AgentUiAction = { type: "asset_picker", entity_id: null };
    expect(resolvePickerType(step(ui, "string"))).toBeNull();
  });

  it("returns null on unknown asset_type with no array hints", () => {
    const ui: AgentUiAction = { type: "asset_picker", entity_id: null };
    expect(resolvePickerType(step(ui, { asset_type: "Unknown" }))).toBeNull();
  });

  it("prefers explicit picker_type over data shape", () => {
    const ui: AgentUiAction = { type: "asset_picker", entity_id: null, picker_type: "avatar" };
    expect(resolvePickerType(step(ui, { clips: [{ id: 1 }] }))).toBe("avatar");
  });
});

describe("parseRecap", () => {
  it("parses bullet-prefixed key/value lines", () => {
    const out = parseRecap("- Product: Mug\n* Clip: Demo\n• Hook: Hi");
    expect(out).toEqual([
      { key: "product", label: "Product", value: "Mug" },
      { key: "clip", label: "Clip", value: "Demo" },
      { key: "hook", label: "Hook", value: "Hi" },
    ]);
  });

  it("accepts dash separator", () => {
    const out = parseRecap("Audio - none");
    expect(out).toEqual([{ key: "audio", label: "Audio", value: "none" }]);
  });

  it("preserves colons inside the value", () => {
    const out = parseRecap("Note: a:b:c");
    expect(out).toEqual([{ key: "note", label: "Note", value: "a:b:c" }]);
  });

  it("ignores blank lines and lines without a separator", () => {
    const out = parseRecap("\nProduct: Mug\nrandom line\n\n");
    expect(out).toEqual([{ key: "product", label: "Product", value: "Mug" }]);
  });

  it("returns an empty array on free-form prose (fallback contract)", () => {
    expect(parseRecap("a sentence with no key value pair structure")).toEqual([]);
  });

  it("handles CRLF line endings", () => {
    const out = parseRecap("Product: A\r\nClip: B");
    expect(out.map((l) => l.key)).toEqual(["product", "clip"]);
  });

  it("rejects keys that start with non-letter characters", () => {
    expect(parseRecap("123: nope")).toEqual([]);
  });
});
