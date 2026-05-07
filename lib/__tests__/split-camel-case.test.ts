/**
 * Text Transformation Utilities Tests
 *
 * splitCamelCase is used to display technical identifiers in a human-readable format
 * (e.g., "NewProfileDetected" → "New Profile Detected")
 */
import { splitCamelCase } from "../utils";

describe("splitCamelCase", () => {
  it("splits camelCase words", () => {
    expect(splitCamelCase("newProfileDetected")).toBe("new Profile Detected");
  });

  it("splits PascalCase words", () => {
    expect(splitCamelCase("NewProfileDetected")).toBe("New Profile Detected");
  });

  it("handles single word", () => {
    expect(splitCamelCase("Hello")).toBe("Hello");
  });

  it("handles already spaced words", () => {
    expect(splitCamelCase("Hello World")).toBe("Hello World");
  });

  it("handles empty string", () => {
    expect(splitCamelCase("")).toBe("");
  });

  it("handles consecutive capital letters", () => {
    expect(splitCamelCase("XMLParser")).toBe("XML Parser");
  });

  it("handles numbers in string", () => {
    expect(splitCamelCase("user123Profile")).toBe("user123 Profile");
  });
});
