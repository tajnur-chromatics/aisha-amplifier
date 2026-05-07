import { ReplyStatus, UserCommentOnSocialAPI } from "../types/aisha-comment-types";

export type ReplyCardVariant =
  | "deleted"
  | "published"
  | "scheduled"
  | "pending"
  | "no-reply"
  | "processing"
  | "escalated"
  | "ignored"
  | "deferred"
  | "failed";

const PROCESSING_STATUSES = new Set<ReplyStatus>([
  ReplyStatus.CommentReceived,
  ReplyStatus.Processing,
  ReplyStatus.Analyzing,
  ReplyStatus.Reasoned,
  ReplyStatus.StrategyDecided,
  ReplyStatus.ReplyGenerating,
]);

export const getReplyVariant = (
  comment: UserCommentOnSocialAPI
): ReplyCardVariant => {
  if (PROCESSING_STATUSES.has(comment.replyStatus)) return "processing";
  if (comment.replyStatus === ReplyStatus.Escalated) return "escalated";
  if (comment.replyStatus === ReplyStatus.Ignored) return "ignored";
  if (comment.replyStatus === ReplyStatus.Deferred) return "deferred";
  if (comment.replyStatus === ReplyStatus.AgentFailed) return "failed";
  if (comment.replyStatus === ReplyStatus.ReplyPublishFailed) return "failed";
  if (comment.replyStatus === ReplyStatus.ReplyDeleted) return "deleted";
  if (comment.replyStatus === ReplyStatus.ReplyPublished) return "published";
  if (comment.replyStatus === ReplyStatus.Scheduled) return "scheduled";
  if (!comment.reply) return "no-reply";
  return "pending";
};
