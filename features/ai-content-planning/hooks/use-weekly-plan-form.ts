"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { addDays, startOfDay } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { AdvanceContentCreationRequest } from "../types";
import { DEFAULT_POST_TYPES, parsePostTypeJson } from "../utils/post-types";

const postTypeEntrySchema = z.object({
  type: z.string().min(1, "Type is required"),
  count: z.coerce.number().min(0, "Min 0"),
});

export const weeklyPlanSchema = z.object({
  userPageTokenId: z.coerce.number().min(1, "Page is required"),
  platform: z.string().min(1),
  targetDate: z.date({ required_error: "Date is required" }),
  postTypes: z
    .array(postTypeEntrySchema)
    .length(3)
    .refine(
      (postTypes) => postTypes.some((postType) => postType.count > 0),
      "At least one post type must have a count greater than 0",
    ),
});

export type WeeklyPlanFormValues = z.infer<typeof weeklyPlanSchema>;

interface UseWeeklyPlanFormParams {
  open: boolean;
  isEditMode: boolean;
  item?: AdvanceContentCreationRequest;
  dayWisePlanData?: { planGoal?: string | null } | null;
}

export function useWeeklyPlanForm({ open, isEditMode, item, dayWisePlanData }: UseWeeklyPlanFormParams) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const maxDate = useMemo(() => addDays(today, 6), [today]);

  const [planGoal, setPlanGoal] = useState("");

  const form = useForm<WeeklyPlanFormValues>({
    resolver: zodResolver(weeklyPlanSchema),
    defaultValues: {
      userPageTokenId: 0,
      platform: "",
      targetDate: today,
      postTypes: DEFAULT_POST_TYPES.map((postType) => ({ ...postType })),
    },
  });

  // Single consolidated effect for form reset and planGoal sync
  // This replaces three competing effects that caused a race condition
  useEffect(() => {
    if (!open) return;

    if (isEditMode && item) {
      form.reset({
        userPageTokenId: item.userPageTokenId,
        platform: item.platform,
        targetDate: new Date(item.targetDate),
        postTypes: parsePostTypeJson(item.postType),
      });
      setPlanGoal(item.todaysPlan || "");
      return;
    }

    // Create mode: reset form and derive planGoal from API data
    form.reset({
      userPageTokenId: 0,
      platform: "",
      targetDate: today,
      postTypes: DEFAULT_POST_TYPES.map((postType) => ({ ...postType })),
    });
    setPlanGoal(dayWisePlanData?.planGoal ?? "");
  }, [open, isEditMode, item, form, today, dayWisePlanData]);

  // Reset post types when page changes (create mode only)
  const watchedPageTokenId = form.watch("userPageTokenId");
  useEffect(() => {
    if (isEditMode) return;

    form.setValue(
      "postTypes",
      DEFAULT_POST_TYPES.map((postType) => ({ ...postType })),
    );
  }, [watchedPageTokenId, isEditMode, form]);

  return {
    form,
    planGoal,
    setPlanGoal,
    today,
    maxDate,
  };
}
