"use client";

import { Badge } from "@/components/ui/badge";
import { useShowAiTraining } from "@/hooks/use-show-ai-training";
import { REPLY_STATUS_CONFIG } from "../utils/constants";
import { ReplyAuthorType, ReplyStatus } from "../types/aisha-comment-types";

interface ReplyStatusBadgeProps {
  status: ReplyStatus;
  replyAuthorType?: number;
  size?: "sm" | "md";
}

export function ReplyStatusBadge({
  status,
  replyAuthorType,
  size = "md",
}: ReplyStatusBadgeProps) {
  const showAiTraining = useShowAiTraining();
  const config = REPLY_STATUS_CONFIG[status];

  if (!config) {
    return null;
  }

  const { icon: Icon, className } = config;

  // For published replies, show "AI Replied" / "User Replied" for non-Aisha users
  let label = config.label;
  if (status === ReplyStatus.ReplyPublished && showAiTraining) {
    label =
      replyAuthorType === ReplyAuthorType.AI ? "Replied by AI" : "Replied by User";
  }

  const sizeClasses =
    size === "sm"
      ? "text-xs px-2 py-0.5"
      : "h-8 py-2 px-[0.875rem] gap-2 rounded-full";
  const iconSize = size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3";

  return (
    <Badge
      className={`${className} ${sizeClasses} font-normal text-[11px] leading-none`}
    >
      <Icon className={iconSize} />
      {label}
    </Badge>
  );
}
