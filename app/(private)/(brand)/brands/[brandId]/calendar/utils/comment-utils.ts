import { parseBackendTimestamp } from "@/utils/date";
import { formatDistanceToNow } from "date-fns";

// ─── Platform style config ────────────────────────────────────────────────────

export type Platform = "facebook" | "instagram" | "tiktok";

export const PLATFORM_AVATAR_STYLES: Record<string, string> = {
  facebook: "bg-blue-500 text-white",
  instagram: "bg-gradient-to-br from-purple-500 to-pink-500 text-white",
  tiktok:
    "bg-gradient-to-br from-[#69C9D0] via-black to-[#EE1D52] text-white",
};

export const COMMENTER_AVATAR_STYLES = {
  default:
    "bg-neutral-300 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300",
  critical: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300",
};

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface CommentsSectionProps {
  /** Platform identifier for styling */
  platform: Platform;
  /** Post ID for fetching comments via AishaComment API */
  postId?: string | null;
  /** Whether the parent sheet/modal is open (controls comment fetching) */
  isOpen: boolean;
  /** Display name of the account owner (for reply avatars) */
  displayUsername: string;
  /** Single-char initial for account owner avatar */
  userInitial: string;
  /** Whether this platform supports critical comment marking (FB + IG only) */
  supportsCriticalReview?: boolean;
  /** Whether to use Facebook-style comment bubbles */
  useBubbleStyle?: boolean;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

export const getInitials = (name: string | undefined) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export const formatCommentTime = (
  timestamp: string | null | undefined,
): string => {
  if (!timestamp || timestamp.trim() === "") {
    return "Unknown time";
  }

  try {
    const date = parseBackendTimestamp(timestamp);

    if (isNaN(date.getTime())) {
      return "Unknown time";
    }

    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return "Unknown time";
  }
};

export const formatShortTime = (timestamp: string) => {
  try {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h`;
    } else if (diffInHours < 168) {
      return `${Math.floor(diffInHours / 24)}d`;
    } else {
      return `${Math.floor(diffInHours / 168)}w`;
    }
  } catch {
    return "Unknown";
  }
};

export const isUnreviewedCritical = (comment: {
  isCritical: boolean;
  isReviewed: boolean;
}) => comment.isCritical && !comment.isReviewed;