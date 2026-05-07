/**
 * Reply Card Variant Tests
 *
 * Why this matters:
 * - getReplyVariant maps ReplyStatus enum to UI card variants.
 *   There are 17 enum values mapping to 10 variants. If a new status
 *   is added to the enum but not mapped here, it falls through to "pending"
 *   which could incorrectly show action buttons on a failed/deleted reply.
 * - The PROCESSING_STATUSES set groups 6 pipeline states into one variant.
 *   If one is accidentally removed, users see a "pending" card for a
 *   comment that's actively being processed by the AI agent.
 */
import { ReplyStatus, type UserCommentOnSocialAPI } from "../../types/aisha-comment-types";
import { getReplyVariant } from "../reply-card-utils";

// Helper: create a minimal comment with a specific status
function commentWithStatus(replyStatus: ReplyStatus, reply = "AI generated reply"): UserCommentOnSocialAPI {
  return {
    replyStatus,
    reply,
  } as UserCommentOnSocialAPI;
}

describe("getReplyVariant", () => {
  describe("processing states", () => {
    it.each([
      [ReplyStatus.CommentReceived, "processing"],
      [ReplyStatus.Processing, "processing"],
      [ReplyStatus.Analyzing, "processing"],
      [ReplyStatus.Reasoned, "processing"],
      [ReplyStatus.StrategyDecided, "processing"],
      [ReplyStatus.ReplyGenerating, "processing"],
    ] as const)("maps ReplyStatus %i to 'processing'", (status, expected) => {
      expect(getReplyVariant(commentWithStatus(status))).toBe(expected);
    });
  });

  describe("terminal states", () => {
    it("maps ReplyPublished to 'published'", () => {
      expect(getReplyVariant(commentWithStatus(ReplyStatus.ReplyPublished))).toBe("published");
    });

    it("maps Scheduled to 'scheduled'", () => {
      expect(getReplyVariant(commentWithStatus(ReplyStatus.Scheduled))).toBe("scheduled");
    });

    it("maps ReplyDeleted to 'deleted'", () => {
      expect(getReplyVariant(commentWithStatus(ReplyStatus.ReplyDeleted))).toBe("deleted");
    });
  });

  describe("agent decision states", () => {
    it("maps Escalated to 'escalated'", () => {
      expect(getReplyVariant(commentWithStatus(ReplyStatus.Escalated))).toBe("escalated");
    });

    it("maps Ignored to 'ignored'", () => {
      expect(getReplyVariant(commentWithStatus(ReplyStatus.Ignored))).toBe("ignored");
    });

    it("maps Deferred to 'deferred'", () => {
      expect(getReplyVariant(commentWithStatus(ReplyStatus.Deferred))).toBe("deferred");
    });
  });

  describe("error states", () => {
    it("maps AgentFailed to 'failed'", () => {
      expect(getReplyVariant(commentWithStatus(ReplyStatus.AgentFailed))).toBe("failed");
    });

    it("maps ReplyPublishFailed to 'failed'", () => {
      expect(getReplyVariant(commentWithStatus(ReplyStatus.ReplyPublishFailed))).toBe("failed");
    });
  });

  describe("fallback states", () => {
    it("returns 'no-reply' when reply is empty and status is AiReplyGenerated", () => {
      expect(getReplyVariant(commentWithStatus(ReplyStatus.AiReplyGenerated, ""))).toBe("no-reply");
    });

    it("returns 'pending' for AiReplyGenerated with reply text", () => {
      expect(getReplyVariant(commentWithStatus(ReplyStatus.AiReplyGenerated, "Some reply"))).toBe("pending");
    });
  });
});
