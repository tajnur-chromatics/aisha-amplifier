import { useCallback } from "react";
import { format } from "date-fns";
import { convertUtcToLocalTime } from "@/features/posting-time/utils/posting-time.utils";
import {
  getNextOccurrence,
  findClosestAiTime,
} from "@/features/aisha-scheduler/utils/schedule.utils";
import type { PostingTimeResponse } from "@/features/posting-time/types";
import type {
  AccountSelection,
  AiTimeOption,
  AiSuggestion,
} from "@/features/aisha-scheduler/types/schedule.types";

interface UseAiTimeOptionsParams {
  allPostingTimes: PostingTimeResponse[] | undefined;
  accountSelections: Record<number, AccountSelection>;
}

export function useAiTimeOptions({
  allPostingTimes,
  accountSelections,
}: UseAiTimeOptionsParams) {
  const getPostingTimesForPage = useCallback(
    (userPageTokenId: number): PostingTimeResponse[] => {
      if (!allPostingTimes) return [];
      return allPostingTimes.filter(
        (pt) => pt.userPageTokenId === userPageTokenId,
      );
    },
    [allPostingTimes],
  );

  const getAiTimeOptions = useCallback(
    (userPageTokenId: number): AiTimeOption[] => {
      const times = getPostingTimesForPage(userPageTokenId);
      if (!times.length) return [];

      const options = times.map((pt) => {
        const nextDate = getNextOccurrence(pt.dayOfWeek, pt.hourUtc);
        return {
          value: nextDate.toISOString(),
          label: format(nextDate, "dd MMM, hh:mm a"),
          confidence: Math.round(pt.confidence * 100),
          date: nextDate,
        };
      });

      options.sort((a, b) => a.date.getTime() - b.date.getTime());

      const seen = new Set<string>();
      return options
        .filter((o) => {
          if (seen.has(o.value)) return false;
          seen.add(o.value);
          return true;
        })
        .slice(0, 10);
    },
    [getPostingTimesForPage],
  );

  const getAiSuggestion = useCallback(
    (userPageTokenId: number): AiSuggestion | null => {
      const sel = accountSelections[userPageTokenId];
      if (!sel?.manualDate || !sel?.manualTime) return null;

      const [hours, minutes] = sel.manualTime.split(":");
      const selectedHour = parseInt(hours, 10);
      const targetDate = new Date(sel.manualDate);
      targetDate.setHours(selectedHour);
      targetDate.setMinutes(parseInt(minutes, 10));

      const pageTimes = getPostingTimesForPage(userPageTokenId);
      const closest = findClosestAiTime(targetDate, pageTimes);
      if (!closest) return null;

      const local = convertUtcToLocalTime(closest.dayOfWeek, closest.hourUtc);
      const hourStr =
        local.hour === 0
          ? "12:00 AM"
          : local.hour < 12
            ? `${local.hour}:00 AM`
            : local.hour === 12
              ? "12:00 PM"
              : `${local.hour - 12}:00 PM`;

      const matches = selectedHour === local.hour;

      return {
        text: matches
          ? "Great choice! This is an AI-recommended time"
          : `AI Suggests: ${hourStr} for better engagement`,
        matches,
      };
    },
    [accountSelections, getPostingTimesForPage],
  );

  return { getAiTimeOptions, getAiSuggestion, getPostingTimesForPage };
}
