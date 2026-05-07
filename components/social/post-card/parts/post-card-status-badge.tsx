"use client";

import { Badge } from "@/components/ui/badge";
import { PostStatus, PostCardStatusBadgeProps } from "../types";
import { usePostCard } from "../post-card-context";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Ban,
  CalendarFold,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusConfig {
  label: string;
  variant: "default" | "secondary" | "success" | "destructive" | "outline";
  icon: React.ReactNode;
  color: string;
}

const STATUS_CONFIG: Record<PostStatus, StatusConfig> = {
  draft: {
    label: "Draft",
    variant: "secondary",
    icon: <AlertCircle className="w-3 h-3" />,
    color: "text-muted-foreground",
  },
  scheduled: {
    label: "Scheduled",
    variant: "default",
    icon: <CalendarFold className="w-3 h-3" />,
    color: "text-[#FFA500]",
  },
  published: {
    label: "Published",
    variant: "success",
    icon: <CheckCircle className="w-3 h-3" />,
    color: "text-[#00BC7D]",
  },
  failed: {
    label: "Failed",
    variant: "destructive",
    icon: <XCircle className="w-3 h-3" />,
    color: "text-destructive",
  },
  cancelled: {
    label: "Cancelled",
    variant: "outline",
    icon: <Ban className="w-3 h-3" />,
    color: "text-muted-foreground",
  },
};

export function PostCardStatusBadge({
  status: statusOverride,
  size = "default",
  className,
}: PostCardStatusBadgeProps) {
  const { post } = usePostCard();
  const status = statusOverride ?? post.status;
  const config = STATUS_CONFIG[status];

  const sizeClass =
    size === "sm"
      ? "h-[2.125rem] py-[0.625rem] px-3 gap-[0.375rem] text-xs font-medium leading-tight"
      : "h-[2.125rem] py-[0.625rem] px-3 gap-[0.375rem] text-xs font-medium leading-tight";

  return (
    <Badge
      variant={config.variant}
      className={cn(
        "rounded-full bg-white/[0.35] dark:bg-white/20 shadow-none border-0",
        config.color,
        sizeClass,
        className
      )}
    >
      {config.icon}
      {config.label}
    </Badge>
  );
}
