"use client";

import AlarmIcon from "@/assets/icons/icons-v2/alarm-icon";
import PawError from "@/assets/icons/icons-v2/paw-error";
import ReplyIcon from "@/assets/icons/icons-v2/reply-icon";
import BellAttention from "@/assets/icons/icons-v2/bell-attention";
import {
  CircleCheckBig,
  Send,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import type { ReactNode } from "react";

export type PendingDecisionCategory =
  | "post_approval"
  | "post_publish_failed"
  | "comment_reply_failed"
  | "critical_comment";

type GradientColor = "amber" | "red" | "orange" | "violet";

interface CategoryConfig {
  title: string;
  subtitle: string;
  successMessage: string;
  successSubtitle: string;
  actionLabel: string;
  icon: ReactNode;
  successIcon: ReactNode;
  gradientColor: GradientColor;
}

const CATEGORY_CONFIG: Record<PendingDecisionCategory, CategoryConfig> = {
  post_approval: {
    title: "Post Publish Approval needed",
    subtitle: "Content ready to publish",
    successMessage: "No approvals pending",
    successSubtitle: "All content has been reviewed and approved",
    actionLabel: "Review now",
    icon: <AlarmIcon />,
    successIcon: <CircleCheckBig className="w-5 h-5 text-green-600" />,
    gradientColor: "amber",
  },
  post_publish_failed: {
    title: "Post Publish failed",
    subtitle: "Connection issue detected",
    successMessage: "All posts publishing smoothly",
    successSubtitle: "All scheduled posts were published successfully",
    actionLabel: "Fix Issue",
    icon: <PawError />,
    successIcon: <Send className="w-5 h-5 text-green-600" />,
    gradientColor: "red",
  },
  comment_reply_failed: {
    title: "Comment Reply Failed",
    subtitle: "Reply could not be sent",
    successMessage: "All replies sent successfully",
    successSubtitle: "Every comment reply was delivered without issues",
    actionLabel: "Review",
    icon: <ReplyIcon />,
    successIcon: <MessageSquare className="w-5 h-5 text-green-600" />,
    gradientColor: "orange",
  },
  critical_comment: {
    title: "Critical Comment for Review",
    subtitle: "Flagged for human review",
    successMessage: "No critical comments found",
    successSubtitle: "All comments are looking positive",
    actionLabel: "Review",
    icon: <BellAttention />,
    successIcon: <ShieldCheck className="w-5 h-5 text-green-600" />,
    gradientColor: "violet",
  },
};

interface PendingDecisionCardProps {
  category: PendingDecisionCategory;
  count: number;
  onAction?: () => void;
  /** When true, shows just the title instead of "X brands — Title" */
  singleBrand?: boolean;
}

export function PendingDecisionCard({
  category,
  count,
  onAction,
  singleBrand,
}: PendingDecisionCardProps) {
  const config = CATEGORY_CONFIG[category];
  const isEmpty = count === 0;

  return (
    <div
      className={`rounded-xl gradient-border-animated ${isEmpty ? "green" : config.gradientColor}`}
    >
      <div className="rounded-xl px-2 py-5 bg-white dark:bg-gray-900">
        <div className="flex items-center justify-between rounded-lg">
          <div className="flex items-center gap-2">
            <div
              className={`rounded-lg p-4 ${isEmpty ? "bg-green-100 dark:bg-green-900/20" : "bg-[#20263A0D] dark:bg-white/5"}`}
            >
              {isEmpty ? config.successIcon : config.icon}
            </div>
            <div className="grid gap-0.5">
              <p
                className={`text-sm font-medium ${isEmpty ? "text-green-700 dark:text-green-400" : ""}`}
              >
                {isEmpty
                  ? config.successMessage
                  : singleBrand
                    ? config.title
                    : `${count} ${count === 1 ? "brand" : "brands"} — ${config.title}`}
              </p>
              <p
                className={`text-xs ${isEmpty ? "text-green-600/60 dark:text-green-500/50" : "text-gray-500"}`}
              >
                {isEmpty ? config.successSubtitle : config.subtitle}
              </p>
            </div>
          </div>
          {!isEmpty && (
            <button
              className="rounded-md bg-[#EF44441A] text-[#EF4444] dark:bg-white/10 p-2 text-xs cursor-pointer whitespace-nowrap"
              onClick={onAction}
            >
              {config.actionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
