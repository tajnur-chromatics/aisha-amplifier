"use client";

import React from "react";
import { MessageSquare, Globe, Bot } from "lucide-react";
import { cn } from "@/lib/utils";
import { CommentAuditTimelineItem } from "@/features/engagement-center/types/comment-audit-types";
import {
  getEventLabel,
  getEventIcon,
  getEventColor,
  getLineColor,
} from "@/features/engagement-center/utils/audit-utils";
import { parseBackendTimestamp } from "@/utils/date";
import { DataField, ChangeComparison } from "./audit-data-display";

interface TimelineItemProps {
  item: CommentAuditTimelineItem;
  isLast: boolean;
}

export function TimelineItem({ item, isLast }: TimelineItemProps) {
  const label = getEventLabel(item.reason, item.source);
  const Icon = getEventIcon(item.reason, item.source);
  const iconColorClass = getEventColor(item.reason, item.source);
  const lineColorClass = getLineColor(item.reason, item.source);

  // Render data changes based on new/previous data
  const renderDataChanges = () => {
    const elements: React.ReactNode[] = [];

    if (item.newData) {
      // Comment text
      const commentText = item.newData.CommentText || item.newData.commentText;
      if (commentText) {
        elements.push(
          <DataField
            key="comment"
            icon={<MessageSquare className="w-3.5 h-3.5" />}
            label="Comment"
            value={commentText as string}
          />,
        );
      }

      // Platform
      const platform = item.newData.Platform || item.newData.platform;
      if (platform) {
        elements.push(
          <DataField
            key="platform"
            icon={<Globe className="w-3.5 h-3.5" />}
            label="Platform"
            value={platform as string}
          />,
        );
      }

      // Reply — with comparison if previous exists
      const newReply = (item.newData.Reply ||
        item.newData.reply ||
        item.newData.AiGeneratedReply ||
        item.newData.aiGeneratedReply) as string | undefined;

      if (newReply) {
        const oldReply = (item.previousData?.Reply ||
          item.previousData?.reply ||
          item.previousData?.AiGeneratedReply ||
          item.previousData?.aiGeneratedReply) as string | null | undefined;

        elements.push(
          <ChangeComparison
            key="reply"
            icon={<Bot className="w-3.5 h-3.5" />}
            label="AI Reply"
            oldValue={oldReply || null}
            newValue={newReply}
          />,
        );
      }
    }

    if (elements.length === 0) return null;
    return <div className="mt-3 space-y-2">{elements}</div>;
  };

  return (
    <div className="flex gap-4 relative">
      {/* Left side - Source badge */}
      <div className="shrink-0 w-16 pt-1">
        <span
          className={cn(
            "text-[10px] font-medium px-1.5 py-0.5 rounded",
            item.source === "Webhook"
              ? "text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30"
              : item.source === "System"
                ? "text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30"
                : "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800",
          )}
        >
          {item.source}
        </span>
      </div>

      {/* Timeline connector */}
      <div className="relative flex flex-col items-center">
        {!isLast && (
          <div
            className={cn(
              "absolute left-1/2 -translate-x-1/2 top-0 w-0.5 h-full",
              lineColorClass,
            )}
          />
        )}
        <div
          className={cn(
            "relative flex items-center justify-center w-9 h-9 rounded-full z-10 shadow-md ring-4 ring-background",
            iconColorClass,
          )}
        >
          <Icon className="w-4 h-4 text-white" />
        </div>
      </div>

      {/* Right side - Content */}
      <div className="flex-1 min-w-0 pb-6">
        <h4 className="text-sm font-semibold text-foreground leading-tight pt-1">
          {label}
        </h4>
        <p className="text-xs text-muted-foreground mt-0.5">
          {parseBackendTimestamp(item.createdAt).toLocaleString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
        {renderDataChanges()}
      </div>
    </div>
  );
}
