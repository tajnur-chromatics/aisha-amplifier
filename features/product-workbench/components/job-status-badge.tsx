"use client";

import { AlertCircle, CheckCircle, Clock, Loader2, Timer, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { WorkbenchGenerationStatusType } from "@/features/product-workbench/types";

interface JobStatusBadgeProps {
  status: WorkbenchGenerationStatusType;
}

export function JobStatusBadge({ status }: JobStatusBadgeProps) {
  const statusConfig = {
    [WorkbenchGenerationStatusType.Draft]: {
      label: "Pending",
      color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
      icon: Clock,
    },
    [WorkbenchGenerationStatusType.Queued]: {
      label: "Queued",
      color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
      icon: Clock,
    },
    [WorkbenchGenerationStatusType.Running]: {
      label: "Processing",
      color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
      icon: Loader2,
    },
    [WorkbenchGenerationStatusType.Succeeded]: {
      label: "Completed",
      color: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
      icon: CheckCircle,
    },
    [WorkbenchGenerationStatusType.Failed]: {
      label: "Failed",
      color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
      icon: AlertCircle,
    },
    [WorkbenchGenerationStatusType.Cancelled]: {
      label: "Cancelled",
      color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
      icon: XCircle,
    },
    [WorkbenchGenerationStatusType.Expired]: {
      label: "Timeout",
      color: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
      icon: Timer,
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge className={`${config.color} flex items-center gap-1 border-0`}>
      <Icon className={`h-3 w-3 ${status === WorkbenchGenerationStatusType.Running ? "animate-spin" : ""}`} />
      {config.label}
    </Badge>
  );
}
