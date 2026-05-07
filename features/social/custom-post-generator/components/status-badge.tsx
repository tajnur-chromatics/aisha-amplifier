import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PostStatus } from "../types";

interface StatusBadgeProps {
  status?: PostStatus;
  className?: string;
}

const statusConfig: Record<
  PostStatus,
  { variant: "default" | "secondary" | "destructive" | "outline" | "success"; label: string }
> = {
  Pending: { variant: "secondary", label: "Pending" },
  Processing: { variant: "default", label: "Processing" },
  Completed: { variant: "success", label: "Completed" },
  Failed: { variant: "destructive", label: "Failed" },
  Cancelled: { variant: "outline", label: "Cancelled" },
};

export function StatusBadge({ status = "Pending", className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={cn("capitalize", className)}>
      {config.label}
    </Badge>
  );
}
