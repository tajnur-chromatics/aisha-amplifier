"use client";

import type { WeeklyPlanFormValues } from "./use-weekly-plan-form";

interface PostTypeCounterState {
  currentCount: number;
  canIncrement: boolean;
  canDecrement: boolean;
  effectiveMax: number;
}

interface UsePostTypeCounterParams {
  postTypes: WeeklyPlanFormValues["postTypes"];
  maxDailyPosts: number;
}

export function usePostTypeCounter({ postTypes, maxDailyPosts }: UsePostTypeCounterParams) {
  const getCounterState = (index: number): PostTypeCounterState => {
    const currentCount = Number(postTypes[index]?.count) || 0;

    const otherTotal = postTypes.reduce(
      (sum, postType, currentIndex) => (currentIndex !== index ? sum + (Number(postType.count) || 0) : sum),
      0,
    );

    const rowMax = Math.max(0, maxDailyPosts - otherTotal);
    const effectiveMax = rowMax;
    const canIncrement = currentCount < effectiveMax;
    const canDecrement = currentCount > 0;

    return {
      currentCount,
      canIncrement,
      canDecrement,
      effectiveMax,
    };
  };

  const getTotalCount = () => {
    return postTypes.reduce((sum, postType) => sum + (postType.count ?? 0), 0);
  };

  return {
    getCounterState,
    getTotalCount,
  };
}
