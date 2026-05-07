"use client";

import {
  Wand2,
  Trash2,
  CheckCircle2,
  Info,
  Loader2,
  AlertTriangle,
  EyeOff,
  PauseCircle,
  AlertOctagon,
} from "lucide-react";
import SparkleCluster from "@/assets/icons/sparkle-cluster";

import { ReplyCardVariant } from "../../utils/reply-card-utils";

export function ReplyStatusHeader({ variant }: { variant: ReplyCardVariant }) {
  switch (variant) {
    case "deleted":
      return (
        <h1 className="mb-2 text-sm text-red-500 flex items-center gap-2">
          <Trash2 className="w-4" />
          Deleted Reply
        </h1>
      );
    case "published":
      return (
        <div className="flex items-center gap-1.5 mb-2">
          <CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
          <span className="text-xs font-medium text-green-700 dark:text-green-400">
            Your Reply
          </span>
        </div>
      );
    case "scheduled":
      return (
        <div className="flex items-center gap-1.5 mb-2">
          <Wand2 className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
          <span className="text-xs font-medium text-purple-700 dark:text-purple-400">
            AI Generated Reply
          </span>
        </div>
      );
    case "pending":
      return (
        <h1 className="mb-2 uppercase text-violet-700 dark:text-violet-300 flex items-center gap-2">
          <SparkleCluster className="w-5" /> AI Recommendation
        </h1>
      );
    case "no-reply":
      return (
        <h1 className="mb-2 text-violet-700 dark:text-violet-300 flex items-center gap-2">
          <Info className="w-5" /> No Reply Generated
        </h1>
      );
    case "processing":
      return (
        <h1 className="mb-2 text-sm text-blue-600 dark:text-blue-400 flex items-center gap-2">
          <Loader2 className="w-4 animate-spin" />
          Processing...
        </h1>
      );
    case "escalated":
      return (
        <h1 className="mb-2 text-sm text-orange-600 dark:text-orange-400 flex items-center gap-2">
          <AlertTriangle className="w-4" />
          Escalated — Needs Human Review
        </h1>
      );
    case "ignored":
      return (
        <h1 className="mb-2 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
          <EyeOff className="w-4" />
          Ignored by Agent
        </h1>
      );
    case "deferred":
      return (
        <h1 className="mb-2 text-sm text-yellow-600 dark:text-yellow-400 flex items-center gap-2">
          <PauseCircle className="w-4" />
          Deferred — Will Re-evaluate
        </h1>
      );
    case "failed":
      return (
        <h1 className="mb-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
          <AlertOctagon className="w-4" />
          Failed
        </h1>
      );
  }
}
