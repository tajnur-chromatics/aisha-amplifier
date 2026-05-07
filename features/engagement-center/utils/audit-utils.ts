import {
  Webhook,
  RefreshCw,
  Send,
  Edit,
  Trash2,
  Plus,
  Activity,
  Bot,
  Eye,
  XCircle,
} from "lucide-react";
import {
  CommentAudit,
  ParsedAuditData,
  CommentAuditTimelineItem,
} from "../types/comment-audit-types";

// Helper to safely parse JSON data
export const parseAuditData = (data: string | null): ParsedAuditData | null => {
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

// Transform API data to timeline items
export const transformToTimelineItems = (
  audits: CommentAudit[]
): CommentAuditTimelineItem[] => {
  return audits.map((audit) => ({
    id: audit.bentoCommentAuditId,
    source: audit.source,
    reason: audit.reason,
    previousData: parseAuditData(audit.previousData),
    newData: parseAuditData(audit.newData),
    createdAt: audit.createdAt,
  }));
};

// Derive a display label from reason + source
export const getEventLabel = (reason: string | null, source: string): string => {
  if (reason) return reason;
  return source;
};

// Get icon based on reason/source
export const getEventIcon = (reason: string | null, source: string) => {
  const text = (reason || source).toLowerCase();

  if (source.toLowerCase() === "webhook") return Webhook;
  if (text.includes("regenerat")) return RefreshCw;
  if (text.includes("publish") || text.includes("sent")) return Send;
  if (text.includes("edit") || text.includes("update")) return Edit;
  if (text.includes("delete")) return Trash2;
  if (text.includes("insert") || text.includes("create")) return Plus;
  if (text.includes("read") || text.includes("mark")) return Eye;
  if (text.includes("declined") || text.includes("reject")) return XCircle;
  if (text.includes("automatic") || text.includes("generated")) return Bot;
  return Activity;
};

// Get status color based on reason/source
export const getEventColor = (reason: string | null, source: string): string => {
  const text = (reason || source).toLowerCase();

  if (text.includes("publish")) return "bg-green-500";
  if (text.includes("regenerat") || text.includes("automatic"))
    return "bg-blue-500";
  if (source.toLowerCase() === "webhook" || text.includes("insert"))
    return "bg-purple-500";
  if (text.includes("delete")) return "bg-red-500";
  if (text.includes("declined") || text.includes("reject")) return "bg-red-500";
  if (text.includes("edit") || text.includes("update")) return "bg-amber-500";
  if (text.includes("read") || text.includes("mark")) return "bg-gray-400";
  return "bg-gray-500";
};

// Get line color
export const getLineColor = (reason: string | null, source: string): string => {
  const text = (reason || source).toLowerCase();

  if (text.includes("publish")) return "bg-green-300 dark:bg-green-700";
  if (text.includes("regenerat") || text.includes("automatic"))
    return "bg-blue-300 dark:bg-blue-700";
  if (source.toLowerCase() === "webhook" || text.includes("insert"))
    return "bg-purple-300 dark:bg-purple-700";
  if (text.includes("delete")) return "bg-red-300 dark:bg-red-700";
  if (text.includes("declined") || text.includes("reject"))
    return "bg-red-300 dark:bg-red-700";
  if (text.includes("edit") || text.includes("update"))
    return "bg-amber-300 dark:bg-amber-700";
  return "bg-gray-300 dark:bg-gray-600";
};
