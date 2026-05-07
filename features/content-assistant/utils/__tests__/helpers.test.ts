/**
 * Content Assistant Helper Tests
 *
 * Why this matters:
 * - hashString is used for deduplication. If it produces collisions for
 *   different inputs, duplicate messages get deduplicated away and users
 *   lose content. If it crashes on empty/special chars, the chat breaks.
 * - extractUserPageTokenId parses JSON from conversation params. If it
 *   fails silently on malformed JSON instead of returning null, downstream
 *   code gets undefined and crashes when trying to fetch social page data.
 */
import { extractUserPageTokenId, hashString } from "../helpers";

describe("hashString", () => {
  it("returns consistent hash for same input", () => {
    const hash1 = hashString("hello world");
    const hash2 = hashString("hello world");
    expect(hash1).toBe(hash2);
  });

  it("returns different hashes for different inputs", () => {
    const hash1 = hashString("hello");
    const hash2 = hashString("world");
    expect(hash1).not.toBe(hash2);
  });

  it("handles empty string", () => {
    const hash = hashString("");
    expect(hash).toBe("0"); // hash of 0 in base36
  });

  it("handles special characters", () => {
    expect(() => hashString("@#$%^&*()")).not.toThrow();
    expect(() => hashString("emoji: 🎉")).not.toThrow();
  });

  it("returns a base36 string (alphanumeric)", () => {
    const hash = hashString("test string");
    expect(hash).toMatch(/^-?[0-9a-z]+$/);
  });
});

describe("extractUserPageTokenId", () => {
  it("extracts numeric userPageTokenId from valid JSON", () => {
    const json = JSON.stringify({ userPageTokenId: 42, other: "data" });
    expect(extractUserPageTokenId(json)).toBe(42);
  });

  it("returns null for null input", () => {
    expect(extractUserPageTokenId(null)).toBeNull();
  });

  it("returns null for undefined input", () => {
    expect(extractUserPageTokenId(undefined)).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(extractUserPageTokenId("")).toBeNull();
  });

  it("returns null for invalid JSON", () => {
    expect(extractUserPageTokenId("{broken")).toBeNull();
  });

  it("returns null when userPageTokenId is not a number", () => {
    const json = JSON.stringify({ userPageTokenId: "not-a-number" });
    expect(extractUserPageTokenId(json)).toBeNull();
  });

  it("returns null when userPageTokenId is missing from JSON", () => {
    const json = JSON.stringify({ someOtherField: 42 });
    expect(extractUserPageTokenId(json)).toBeNull();
  });

  it("returns 0 when userPageTokenId is 0 (valid number)", () => {
    const json = JSON.stringify({ userPageTokenId: 0 });
    expect(extractUserPageTokenId(json)).toBe(0);
  });
});
