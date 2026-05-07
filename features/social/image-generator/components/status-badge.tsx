import { Badge } from "@/components/ui/badge";
import type { ImageStatus } from "../types";

interface StatusBadgeProps {
  status: ImageStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const getStatusVariant = (status: ImageStatus) => {
    switch (status) {
      case "Pending":
        return "secondary";
      case "Processing":
        return "default";
      case "Completed":
        return "success";
      case "Failed":
        return "destructive";
      case "Cancelled":
        return "outline";
      default:
        return "default";
    }
  };

  return (
    <Badge variant={getStatusVariant(status)} className="capitalize">
      {status}
    </Badge>
  );
}
