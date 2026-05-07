import { describe, expect, it } from "vitest";
import { buildPostTypeJson, parsePostTypeJson } from "./post-types";

describe("post-types utils", () => {
  describe("buildPostTypeJson", () => {
    it("should build JSON from valid entries", () => {
      const entries = [
        { type: "Text", count: 1 },
        { type: "Image", count: 2 },
        { type: "Video", count: 0 },
      ];
      expect(buildPostTypeJson(entries)).toBe('{"Text":1,"Image":2,"Video":0}');
    });

    it("should skip entries with empty type", () => {
      const entries = [
        { type: "", count: 5 },
        { type: "Image", count: 3 },
      ];
      expect(buildPostTypeJson(entries)).toBe('{"Image":3}');
    });

    it("should handle all zero counts", () => {
      const entries = [
        { type: "Text", count: 0 },
        { type: "Image", count: 0 },
        { type: "Video", count: 0 },
      ];
      expect(buildPostTypeJson(entries)).toBe('{"Text":0,"Image":0,"Video":0}');
    });

    it("should handle empty array", () => {
      expect(buildPostTypeJson([])).toBe("{}");
    });
  });

  describe("parsePostTypeJson", () => {
    it("should parse valid JSON with all types", () => {
      const json = '{"Text":1,"Image":2,"Video":1}';
      const result = parsePostTypeJson(json);
      expect(result).toEqual([
        { type: "Text", count: 1 },
        { type: "Image", count: 2 },
        { type: "Video", count: 1 },
      ]);
    });

    it("should default missing keys to 0", () => {
      const json = '{"Text":1}';
      const result = parsePostTypeJson(json);
      expect(result).toEqual([
        { type: "Text", count: 1 },
        { type: "Image", count: 0 },
        { type: "Video", count: 0 },
      ]);
    });

    it("should handle non-numeric values by defaulting to 0", () => {
      const json = '{"Text":"not-a-number","Image":2,"Video":true}';
      const result = parsePostTypeJson(json);
      expect(result).toEqual([
        { type: "Text", count: 0 },
        { type: "Image", count: 2 },
        { type: "Video", count: 0 },
      ]);
    });

    it("should handle null values by defaulting to 0", () => {
      const json = '{"Text":null,"Image":3}';
      const result = parsePostTypeJson(json);
      expect(result).toEqual([
        { type: "Text", count: 0 },
        { type: "Image", count: 3 },
        { type: "Video", count: 0 },
      ]);
    });

    it("should handle malformed JSON by returning defaults", () => {
      const json = "{invalid json}";
      const result = parsePostTypeJson(json);
      expect(result).toEqual([
        { type: "Text", count: 0 },
        { type: "Image", count: 0 },
        { type: "Video", count: 0 },
      ]);
    });

    it("should handle empty string by returning defaults", () => {
      const result = parsePostTypeJson("");
      expect(result).toEqual([
        { type: "Text", count: 0 },
        { type: "Image", count: 0 },
        { type: "Video", count: 0 },
      ]);
    });

    it("should handle empty object JSON", () => {
      const json = "{}";
      const result = parsePostTypeJson(json);
      expect(result).toEqual([
        { type: "Text", count: 0 },
        { type: "Image", count: 0 },
        { type: "Video", count: 0 },
      ]);
    });

    it("should handle extra keys in JSON by ignoring them", () => {
      const json = '{"Text":1,"Image":2,"Video":0,"ExtraKey":99}';
      const result = parsePostTypeJson(json);
      expect(result).toEqual([
        { type: "Text", count: 1 },
        { type: "Image", count: 2 },
        { type: "Video", count: 0 },
      ]);
    });

    it("should handle array JSON by returning defaults", () => {
      const json = "[1, 2, 3]";
      const result = parsePostTypeJson(json);
      expect(result).toEqual([
        { type: "Text", count: 0 },
        { type: "Image", count: 0 },
        { type: "Video", count: 0 },
      ]);
    });
  });
});
