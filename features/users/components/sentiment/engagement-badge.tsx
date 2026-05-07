import React from "react";
import { Badge } from "@/components/ui/badge";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface EngagementBadgeProps {
  percentage: string;
  variant?: "success" | "default" | "secondary";
  size?: "sm" | "md";
  className?: string;
}

export function EngagementBadge({
  percentage,
  variant = "default",
  size = "sm",
  className,
}: EngagementBadgeProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          variant={variant}
          className={cn(
            "gap-1.5 font-medium cursor-help",
            size === "sm" && "text-xs px-2 py-0.5",
            size === "md" && "text-sm px-2.5 py-1",
            className
          )}
        >
          <TrendingUp
            className={cn(
              size === "sm" && "h-3 w-3",
              size === "md" && "h-3.5 w-3.5"
            )}
          />
          {percentage}
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={8}>
        <p>Predicted engagement rate based on AI analysis</p>
      </TooltipContent>
    </Tooltip>
  );
}
