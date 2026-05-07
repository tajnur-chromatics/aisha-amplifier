import type { UserCommentOnSocialAPI } from "../types/aisha-comment-types";

/**
 * Map of parentCommentId -> child comments.
 * Key is the parent's `commentId` (string), not `bentoCommentId` (number),
 * because `parentCommentId` on child comments references the parent's `commentId`.
 */
export type ThreadMap = Map<string, UserCommentOnSocialAPI[]>;

/**
 * Check if a comment is a root-level comment (not a reply to another comment).
 * A root comment's parentCommentId equals its postId.
 * Falls back to commentDepth === 0 when parentCommentId or postId is missing.
 */
function isRootComment(comment: UserCommentOnSocialAPI): boolean {
  if (comment.parentCommentId && comment.postId) {
    return comment.parentCommentId === comment.postId;
  }
  return comment.commentDepth === 0;
}

/**
 * Build a lookup map grouping child comments by their parentCommentId.
 * Only includes replies (non-root comments).
 */
export function buildThreadMap(comments: UserCommentOnSocialAPI[]): ThreadMap {
  const map: ThreadMap = new Map();

  for (const comment of comments) {
    if (!isRootComment(comment) && comment.parentCommentId) {
      const existing = map.get(comment.parentCommentId);
      if (existing) {
        existing.push(comment);
      } else {
        map.set(comment.parentCommentId, [comment]);
      }
    }
  }

  return map;
}

/**
 * Filter to only root-level comments.
 */
export function getRootComments(comments: UserCommentOnSocialAPI[]): UserCommentOnSocialAPI[] {
  return comments.filter(isRootComment);
}

/**
 * Get child comments for a given parent from the thread map.
 */
export function getChildComments(threadMap: ThreadMap, parentCommentId: string): UserCommentOnSocialAPI[] {
  return threadMap.get(parentCommentId) ?? [];
}

/**
 * Get the number of replies for a given parent comment.
 */
export function getReplyCount(threadMap: ThreadMap, parentCommentId: string): number {
  return getChildComments(threadMap, parentCommentId).length;
}
