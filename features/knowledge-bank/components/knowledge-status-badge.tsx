import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { KnowledgeItemStatus, STATUS_LABELS } from "../types";

interface KnowledgeStatusBadgeProps {
  status: KnowledgeItemStatus;
  className?: string;
}

const statusConfig: Record<KnowledgeItemStatus, { icon: React.ElementType; tooltip: string; className: string }> = {
  [KnowledgeItemStatus.Pending]: {
    icon: Clock,
    tooltip: "Queued for processing",
    className: "bg-zinc-500/90 text-white dark:bg-zinc-400/85 dark:text-white",
  },
  [KnowledgeItemStatus.Processing]: {
    icon: Loader2,
    tooltip: "Extracting and chunking content",
    className: "bg-amber-500/90 text-white dark:bg-amber-400/85 dark:text-white shadow-[0_0_8px_rgba(245,158,11,0.4)]",
  },
  [KnowledgeItemStatus.Ready]: {
    icon: CheckCircle2,
    tooltip: "Content processed and ready for AI training",
    className: "bg-emerald-500/90 text-white dark:bg-emerald-400/85 dark:text-white",
  },
  [KnowledgeItemStatus.Failed]: {
    icon: XCircle,
    tooltip: "Processing failed - check error details",
    className: "bg-red-500/90 text-white dark:bg-red-400/85 dark:text-white",
  },
};

export function KnowledgeStatusBadge({ status, className }: KnowledgeStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const isProcessing = status === KnowledgeItemStatus.Processing;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className={cn("relative", isProcessing && "animate-pulse")}>
          <Badge
            data-testid="knowledge-status-badge"
            variant="secondary"
            className={cn("gap-1 text-xs font-normal backdrop-blur-sm", config.className, className)}
          >
            <Icon className={cn("h-3 w-3", isProcessing && "animate-spin")} />
            {STATUS_LABELS[status]}
          </Badge>
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <p className="text-xs">{config.tooltip}</p>
      </TooltipContent>
    </Tooltip>
  );
}
