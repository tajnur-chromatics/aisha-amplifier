import { AishaSchedulerStatus, AishaSchedulerStatusLabel } from "@/features/users/types/aisha-ai-contents.types";

export const getStatusConfig = (status: number | null | undefined) => {
  if (status === null || status === undefined) {
    return {
      label: "-",
      className: "text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/30 border-gray-200 dark:border-gray-800",
      dotClass: "bg-gray-400",
    };
  }

  switch (status) {
    case AishaSchedulerStatus.Draft:
      return {
        label: AishaSchedulerStatusLabel[AishaSchedulerStatus.Draft],
        className:
          "text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/30 border-gray-200 dark:border-gray-800",
        dotClass: "bg-gray-500",
      };
    case AishaSchedulerStatus.Scheduled:
      return {
        label: AishaSchedulerStatusLabel[AishaSchedulerStatus.Scheduled],
        className:
          "text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800",
        dotClass: "bg-blue-500",
      };
    case AishaSchedulerStatus.Published:
      return {
        label: AishaSchedulerStatusLabel[AishaSchedulerStatus.Published],
        className:
          "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800",
        dotClass: "bg-emerald-500",
      };
    case AishaSchedulerStatus.Blocked:
      return {
        label: AishaSchedulerStatusLabel[AishaSchedulerStatus.Blocked],
        className:
          "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800",
        dotClass: "bg-amber-500",
      };
    case AishaSchedulerStatus.Failed:
      return {
        label: AishaSchedulerStatusLabel[AishaSchedulerStatus.Failed],
        className: "text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800",
        dotClass: "bg-red-500",
      };
    default:
      return {
        label: "-",
        className:
          "text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/30 border-gray-200 dark:border-gray-800",
        dotClass: "bg-gray-400",
      };
  }
};

export const formatContent = (text: string) => {
  if (!text) return "";
  return text.replace(/\\n/g, "\n").replace(/\\r/g, "\r").replace(/\\t/g, "\t");
};

export const highlightHashtags = (text: string) => {
  const parts = text.split(/(#[\w]+)/g);
  return parts.map((part, index) => {
    if (part.startsWith("#")) {
      return (
        <span key={index} className="text-blue-600 dark:text-blue-400 font-medium">
          {part}
        </span>
      );
    }
    return part;
  });
};

export const parseSentimentData = (jsonString: string) => {
  if (!jsonString || jsonString.trim() === "") return null;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parsed: Record<string, any> = JSON.parse(jsonString);

    if (!parsed || typeof parsed !== "object") return null;

    return {
      sentiment: parsed.sentiment || null,
      emotion: parsed.emotion || null,
      why_sentiment: parsed.why_sentiment || null,
      why_emotion: parsed.why_emotion || null,
      caption_check: parsed.caption_check || null,
      relative_prediction: parsed.relative_prediction || null,
      confidence: parsed.confidence || null,
      performance_factors: Array.isArray(parsed.performance_factors) ? (parsed.performance_factors as string[]) : [],
      suggested_changes: Array.isArray(parsed.suggested_changes) ? (parsed.suggested_changes as string[]) : [],
      semantic_completeness: parsed.semantic_completeness || null,
      user_baseline: parsed.user_baseline || null,
    };
  } catch (error) {
    console.error("Failed to parse sentiment JSON:", error);
    return null;
  }
};
