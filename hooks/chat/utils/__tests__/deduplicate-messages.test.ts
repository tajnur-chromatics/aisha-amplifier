import { createChatMessage } from "@/testing";
import { deduplicateMessages } from "../deduplicate-messages";

describe("deduplicateMessages", () => {
  it("returns empty array for empty input", () => {
    expect(deduplicateMessages([])).toEqual([]);
  });

  it("keeps unique messages unchanged", () => {
    const messages = [
      createChatMessage({ id: "1", bentoMessageId: 1, role: "user", content: "Hello" }),
      createChatMessage({ id: "2", bentoMessageId: 2, role: "assistant", content: "Hi there" }),
    ];
    expect(deduplicateMessages(messages)).toHaveLength(2);
  });

  // Strategy 1: bentoMessageId + role
  describe("Strategy 1 - bentoMessageId + role", () => {
    it("deduplicates messages with same bentoMessageId and role", () => {
      const messages = [
        createChatMessage({ id: "1", bentoMessageId: 10, role: "assistant", content: "First" }),
        createChatMessage({ id: "2", bentoMessageId: 10, role: "assistant", content: "Duplicate" }),
      ];
      const result = deduplicateMessages(messages);
      expect(result).toHaveLength(1);
      expect(result[0].content).toBe("First");
    });

    it("keeps messages with same bentoMessageId but different roles", () => {
      const messages = [
        createChatMessage({ id: "1", bentoMessageId: 10, role: "user", content: "Question" }),
        createChatMessage({ id: "2", bentoMessageId: 10, role: "assistant", content: "Answer" }),
      ];
      expect(deduplicateMessages(messages)).toHaveLength(2);
    });
  });

  // Strategy 2: content hash + time window
  describe("Strategy 2 - content hash + time window", () => {
    it("deduplicates messages without IDs that have same content within 5 seconds", () => {
      const baseTime = new Date("2026-03-17T10:00:00Z");
      const messages = [
        createChatMessage({
          id: "1",
          bentoMessageId: undefined,
          role: "user",
          content: "Same content",
          timestamp: baseTime,
        }),
        createChatMessage({
          id: "2",
          bentoMessageId: undefined,
          role: "user",
          content: "Same content",
          timestamp: new Date(baseTime.getTime() + 2000), // 2s later
        }),
      ];
      expect(deduplicateMessages(messages)).toHaveLength(1);
    });

    it("keeps messages without IDs that have same content but different time windows", () => {
      const baseTime = new Date("2026-03-17T10:00:00Z");
      const messages = [
        createChatMessage({
          id: "1",
          bentoMessageId: undefined,
          role: "user",
          content: "Same content",
          timestamp: baseTime,
        }),
        createChatMessage({
          id: "2",
          bentoMessageId: undefined,
          role: "user",
          content: "Same content",
          timestamp: new Date(baseTime.getTime() + 10000), // 10s later, different window
        }),
      ];
      expect(deduplicateMessages(messages)).toHaveLength(2);
    });
  });

  // Strategy 3: assistant content signature
  describe("Strategy 3 - assistant content signature", () => {
    it("deduplicates assistant messages with identical content signatures", () => {
      const baseTime = new Date("2026-03-17T10:00:00Z");
      const messages = [
        createChatMessage({
          id: "1",
          bentoMessageId: 1,
          role: "assistant",
          content: "Here is your post",
          linkedGenerationId: 100,
          timestamp: baseTime,
        }),
        createChatMessage({
          id: "2",
          bentoMessageId: 2,
          role: "assistant",
          content: "Here is your post",
          linkedGenerationId: 100,
          timestamp: new Date(baseTime.getTime() + 5000), // same 1-min window
        }),
      ];
      expect(deduplicateMessages(messages)).toHaveLength(1);
    });

    it("keeps assistant messages with same content but different linkedGenerationId", () => {
      const baseTime = new Date("2026-03-17T10:00:00Z");
      const messages = [
        createChatMessage({
          id: "1",
          bentoMessageId: 1,
          role: "assistant",
          content: "Here is your post",
          linkedGenerationId: 100,
          timestamp: baseTime,
        }),
        createChatMessage({
          id: "2",
          bentoMessageId: 2,
          role: "assistant",
          content: "Here is your post",
          linkedGenerationId: 200,
          timestamp: baseTime,
        }),
      ];
      expect(deduplicateMessages(messages)).toHaveLength(2);
    });

    it("does not deduplicate generating assistant messages", () => {
      const baseTime = new Date("2026-03-17T10:00:00Z");
      const messages = [
        createChatMessage({
          id: "1",
          bentoMessageId: 1,
          role: "assistant",
          content: "",
          isGenerating: true,
          timestamp: baseTime,
        }),
        createChatMessage({
          id: "2",
          bentoMessageId: 2,
          role: "assistant",
          content: "",
          isGenerating: true,
          timestamp: baseTime,
        }),
      ];
      expect(deduplicateMessages(messages)).toHaveLength(2);
    });
  });

  describe("edge cases", () => {
    it("treats bentoMessageId 0 as no-ID (uses hash strategy)", () => {
      const baseTime = new Date("2026-03-17T10:00:00Z");
      const messages = [
        createChatMessage({
          id: "1",
          bentoMessageId: 0,
          role: "user",
          content: "Same content",
          timestamp: baseTime,
        }),
        createChatMessage({
          id: "2",
          bentoMessageId: 0,
          role: "user",
          content: "Same content",
          timestamp: baseTime,
        }),
      ];
      // bentoMessageId 0 is falsy, so falls through to Strategy 2 (hash)
      // Same content + same time window = deduped
      expect(deduplicateMessages(messages)).toHaveLength(1);
    });

    it("handles messages with empty content", () => {
      const baseTime = new Date("2026-03-17T10:00:00Z");
      const messages = [
        createChatMessage({ id: "1", bentoMessageId: 1, role: "assistant", content: "", timestamp: baseTime }),
        createChatMessage({ id: "2", bentoMessageId: 2, role: "assistant", content: "", timestamp: baseTime }),
      ];
      // Same empty content + same linkedGenerationId (undefined) + same time window = deduped by Strategy 3
      expect(deduplicateMessages(messages)).toHaveLength(1);
    });

    it("handles messages with undefined content gracefully", () => {
      const baseTime = new Date("2026-03-17T10:00:00Z");
      const messages = [
        createChatMessage({
          id: "1",
          bentoMessageId: 1,
          role: "user",
          content: undefined as unknown as string,
          timestamp: baseTime,
        }),
      ];
      // Should not throw
      expect(() => deduplicateMessages(messages)).not.toThrow();
    });

    it("handles large arrays efficiently", () => {
      const baseTime = new Date("2026-03-17T10:00:00Z");
      const messages = Array.from({ length: 1000 }, (_, i) =>
        createChatMessage({
          id: `${i}`,
          bentoMessageId: i + 1,
          role: i % 2 === 0 ? "user" : "assistant",
          content: `Message ${i}`,
          timestamp: new Date(baseTime.getTime() + i * 1000),
        }),
      );
      const start = performance.now();
      const result = deduplicateMessages(messages);
      const elapsed = performance.now() - start;
      expect(result).toHaveLength(1000);
      expect(elapsed).toBeLessThan(100); // Should complete well under 100ms
    });

    it("keeps two streaming messages (both isGenerating) even with identical content", () => {
      const baseTime = new Date("2026-03-17T10:00:00Z");
      const messages = [
        createChatMessage({
          id: "1",
          bentoMessageId: 1,
          role: "assistant",
          content: "Generating...",
          isGenerating: true,
          isStreaming: true,
          timestamp: baseTime,
        }),
        createChatMessage({
          id: "2",
          bentoMessageId: 2,
          role: "assistant",
          content: "Generating...",
          isGenerating: true,
          isStreaming: true,
          timestamp: baseTime,
        }),
      ];
      expect(deduplicateMessages(messages)).toHaveLength(2);
    });
  });

  it("preserves message order after deduplication", () => {
    const baseTime = new Date("2026-03-17T10:00:00Z");
    const messages = [
      createChatMessage({ id: "1", bentoMessageId: 1, role: "user", content: "First", timestamp: baseTime }),
      createChatMessage({
        id: "2",
        bentoMessageId: 2,
        role: "assistant",
        content: "Second",
        timestamp: new Date(baseTime.getTime() + 1000),
      }),
      createChatMessage({
        id: "3",
        bentoMessageId: 3,
        role: "user",
        content: "Third",
        timestamp: new Date(baseTime.getTime() + 2000),
      }),
    ];
    const result = deduplicateMessages(messages);
    expect(result.map((m) => m.content)).toEqual(["First", "Second", "Third"]);
  });
});
