/**
 * Audit Utility Tests
 *
 * Why this matters:
 * - parseAuditData handles JSON from the backend that can be null, empty,
 *   or malformed. Silent failure here = blank audit trails.
 * - getEventIcon/getEventColor map reason strings to UI elements.
 *   Wrong mapping = delete actions show a "create" icon, confusing users
 *   reviewing what happened to their content.
 * - getEventLabel falls back to source when reason is null. If broken,
 *   timeline items show empty labels.
 */
import { getEventColor, getEventLabel, parseAuditData } from "../audit-utils";

describe("parseAuditData", () => {
  it("parses valid JSON", () => {
    const result = parseAuditData('{"reply": "Hello"}');
    expect(result).toEqual({ reply: "Hello" });
  });

  it("returns null for null input", () => {
    expect(parseAuditData(null)).toBeNull();
  });

  it("returns null for invalid JSON", () => {
    expect(parseAuditData("{broken")).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(parseAuditData("")).toBeNull();
  });
});

describe("getEventLabel", () => {
  it("returns reason when present", () => {
    expect(getEventLabel("Reply regenerated", "Manual")).toBe("Reply regenerated");
  });

  it("falls back to source when reason is null", () => {
    expect(getEventLabel(null, "Webhook")).toBe("Webhook");
  });
});

describe("getEventColor", () => {
  it("returns green for publish events", () => {
    expect(getEventColor("Reply published", "Manual")).toBe("bg-green-500");
  });

  it("returns blue for regeneration events", () => {
    expect(getEventColor("Reply regenerated", "AI")).toBe("bg-blue-500");
  });

  it("returns purple for webhook events", () => {
    expect(getEventColor(null, "Webhook")).toBe("bg-purple-500");
  });

  it("returns red for delete events", () => {
    expect(getEventColor("Reply deleted", "Manual")).toBe("bg-red-500");
  });

  it("returns red for declined/rejected events", () => {
    expect(getEventColor("Reply declined", "User")).toBe("bg-red-500");
  });

  it("returns amber for edit/update events", () => {
    expect(getEventColor("Reply edited", "User")).toBe("bg-amber-500");
  });

  it("returns gray for read/mark events", () => {
    expect(getEventColor("Marked as read", "System")).toBe("bg-gray-400");
  });

  it("returns default gray for unknown events", () => {
    expect(getEventColor("Something unknown", "Unknown")).toBe("bg-gray-500");
  });
});
