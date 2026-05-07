"use client";

import { format, formatDistanceToNow } from "date-fns";
import { CheckCircle2, MessageSquare, Minus } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { UserConversation } from "@/features/users/types";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";

interface ConversationsTableProps {
  conversations: UserConversation[];
  totalCount: number;
  completedCount: number;
  abandonedCount: number;
  limit?: number;
}

export const ConversationsTable = ({
  conversations,
  totalCount,
  completedCount,
  abandonedCount,
  limit = 5,
}: ConversationsTableProps) => {
  const rows = conversations.slice(0, limit);

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-6 text-center">
        <MessageSquare className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">No conversations yet</p>
        <p className="text-xs text-muted-foreground/70 mt-1">This user hasn't started any AI conversations.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <ColHeader>Title</ColHeader>
              <ColHeader tooltip="Total messages exchanged in this conversation.">Messages</ColHeader>
              <ColHeader tooltip="Successful vs triggered AI generations (success / total).">Generations</ColHeader>
              <ColHeader tooltip="Whether any generation from this conversation was published to a platform.">
                Published
              </ColHeader>
              <ColHeader tooltip="Most recent message or generation timestamp.">Last activity</ColHeader>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const success = c.successfulGenerations;
              const total = c.totalGenerationsTriggered;
              const failed = c.failedGenerations;
              const ratioTone =
                total === 0
                  ? "text-muted-foreground"
                  : success === total
                    ? "text-emerald-600 dark:text-emerald-400"
                    : success === 0
                      ? "text-red-600 dark:text-red-400"
                      : "text-amber-600 dark:text-amber-400";
              const last = c.lastActivityAt ? parseBackendTimestamp(c.lastActivityAt) : null;
              return (
                <tr key={c.id} className="border-t hover:bg-muted/20 transition-colors">
                  <td className="px-3 py-2.5 max-w-[260px]">
                    <div className="truncate font-medium text-foreground">{c.title || "Untitled"}</div>
                    <div className="text-[10px] text-muted-foreground">ID {c.id}</div>
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{c.messageCount}</td>
                  <td className="px-3 py-2.5">
                    <span className={cn("font-medium tabular-nums", ratioTone)}>
                      {success}/{total}
                    </span>
                    {failed > 0 && <span className="ml-1 text-[10px] text-red-500">· {failed} failed</span>}
                  </td>
                  <td className="px-3 py-2.5">
                    {c.isContentPublished ? (
                      <TooltipProvider delayDuration={200}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="h-4 w-4" aria-label="Published" />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent className="text-xs">Content was published</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ) : (
                      <Minus className="h-4 w-4 text-muted-foreground/40" aria-label="Not published" />
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-muted-foreground">
                    {last ? (
                      <TooltipProvider delayDuration={200}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-help">{formatDistanceToNow(last, { addSuffix: true })}</span>
                          </TooltipTrigger>
                          <TooltipContent className="text-xs">{format(last, "PPP 'at' p")}</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <footer className="px-3 py-2 border-t bg-muted/20 text-[11px] text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>
          Showing <span className="text-foreground tabular-nums">{rows.length}</span> of{" "}
          <span className="text-foreground tabular-nums">{totalCount}</span> conversations
        </span>
        <span className="text-muted-foreground/50">·</span>
        <span className="text-emerald-600 dark:text-emerald-400">
          <span className="tabular-nums">{completedCount}</span> completed
        </span>
        <span className="text-muted-foreground/50">·</span>
        <span className="text-amber-600 dark:text-amber-400">
          <span className="tabular-nums">{abandonedCount}</span> abandoned
        </span>
      </footer>
    </div>
  );
};

const ColHeader = ({ children, tooltip }: { children: React.ReactNode; tooltip?: string }) => (
  <th className="text-left px-3 py-2 font-medium">
    {tooltip ? (
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="cursor-help border-b border-dotted border-muted-foreground/40">{children}</span>
          </TooltipTrigger>
          <TooltipContent className="text-xs max-w-xs">{tooltip}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ) : (
      children
    )}
  </th>
);
