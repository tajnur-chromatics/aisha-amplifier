import type { ReelStatus } from "../types";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: ReelStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const variants: Record<
    ReelStatus,
    { variant: "default" | "secondary" | "destructive" | "outline"; label: string }
  > = {
    Pending: { variant: "secondary", label: "Pending" },
    Processing: { variant: "default", label: "Processing" },
    Completed: { variant: "outline", label: "Completed" },
    Failed: { variant: "destructive", label: "Failed" },
    Cancelled: { variant: "secondary", label: "Cancelled" },
  };

  const config = variants[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
