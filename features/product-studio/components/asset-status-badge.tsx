import { CheckCircle2, Loader2, Upload, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { ASSET_STATUS_LABELS, AssetStatus } from "../types";

interface AssetStatusBadgeProps {
  status: AssetStatus;
  className?: string;
}

const statusConfig: Record<
  AssetStatus,
  { icon: React.ElementType; variant: "default" | "secondary" | "destructive"; tooltip: string }
> = {
  [AssetStatus.Uploaded]: {
    icon: Upload,
    variant: "secondary",
    tooltip: "Queued for AI analysis",
  },
  [AssetStatus.Processing]: {
    icon: Loader2,
    variant: "default",
    tooltip: "AI is generating tags and description - usually takes under a minute",
  },
  [AssetStatus.Ready]: {
    icon: CheckCircle2,
    variant: "secondary",
    tooltip: "Tags and description generated - ready for content generation",
  },
  [AssetStatus.Failed]: {
    icon: XCircle,
    variant: "destructive",
    tooltip: "Analysis failed - check error details",
  },
};

export function AssetStatusBadge({ status, className }: AssetStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const isProcessing = status === AssetStatus.Processing;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className={cn("relative", isProcessing && "animate-pulse")}>
          <Badge
            data-testid="asset-status-badge"
            variant={config.variant}
            className={cn(
              "gap-1 text-xs font-normal backdrop-blur-sm",
              status === AssetStatus.Uploaded && "bg-zinc-500/90 text-white dark:bg-zinc-400/85 dark:text-white",
              isProcessing &&
                "bg-amber-500/90 text-white dark:bg-amber-400/85 dark:text-white shadow-[0_0_8px_rgba(245,158,11,0.4)]",
              status === AssetStatus.Ready && "bg-emerald-500/90 text-white dark:bg-emerald-400/85 dark:text-white",
              className,
            )}
          >
            <Icon className={cn("h-3 w-3", isProcessing && "animate-spin")} />
            {ASSET_STATUS_LABELS[status]}
          </Badge>
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <p className="text-xs">{config.tooltip}</p>
      </TooltipContent>
    </Tooltip>
  );
}
