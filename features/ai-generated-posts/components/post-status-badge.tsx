import { Badge } from "@/components/ui/badge";
import { PostStatus } from "../types";
import { Clock, CheckCircle, XCircle, AlertCircle, Ban, CalendarFold } from "lucide-react";

interface PostStatusBadgeProps {
  status: number;
  size?: "sm" | "default";
}

export default function PostStatusBadge({ status, size = "default" }: PostStatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case PostStatus.Draft:
        return {
          label: "Draft",
          variant: "secondary" as const,
          icon: <AlertCircle className="w-3 h-3" />,
          color: "text-muted-foreground",
        };
      case PostStatus.Scheduled:
        return {
          label: "Scheduled",
          variant: "default" as const,
          icon: <CalendarFold className="w-3 h-3" />,
          color: "text-[#FFA500]",
        };
      case PostStatus.Published:
        return {
          label: "Published",
          variant: "success" as const,
          icon: <CheckCircle className="w-3 h-3" />,
          color: "text-[#00BC7D]",
        };
      case PostStatus.Failed:
        return {
          label: "Failed",
          variant: "destructive" as const,
          icon: <XCircle className="w-3 h-3" />,
          color: "text-destructive",
        };
      case PostStatus.Cancelled:
        return {
          label: "Cancelled",
          variant: "outline" as const,
          icon: <Ban className="w-3 h-3" />,
          color: "text-muted-foreground",
        };
      default:
        return {
          label: "Unknown",
          variant: "outline" as const,  
          icon: null,
          color: "text-gray-900",
        };
    }
  };

  const config = getStatusConfig();
  const className = size === "sm"
    ? "h-[2.125rem] py-[0.625rem] px-3 gap-[0.375rem] text-xs font-medium leading-tight"
    : "h-[2.125rem] py-[0.625rem] px-3 gap-[0.375rem] text-xs font-medium leading-tight";

  return (
    <Badge
      variant={config.variant}
      className={`rounded-full ${config.color} glossy bg-white/55 dark:bg-black/20 shadow-none border-0 ${className}`}
    >
      {config.icon}
      {config.label}
    </Badge>
  );
}