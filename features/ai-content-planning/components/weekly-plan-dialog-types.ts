"use client";

import type { UseFormReturn } from "react-hook-form";
import type { ConnectedPageOption } from "../hooks/use-connected-pages-options";
import type { WeeklyPlanFormValues } from "../hooks/use-weekly-plan-form";

export interface WeeklyPlanFormSectionProps {
  form: UseFormReturn<WeeklyPlanFormValues>;
  connectedPages: ConnectedPageOption[];
  selectedPage: ConnectedPageOption | null;
  pageSelectValue: string;
  isEditMode: boolean;
  isPending: boolean;
  onPageChange: (value: string) => void;
  disabledDateMatcher: (date: Date) => boolean;
}

export interface WeeklyPlanGoalSectionProps {
  planGoal: string;
  isDayWisePlanLoading: boolean;
  dayWisePlanError: Error | null;
  hasPlanGoalInputs: boolean;
  isPending: boolean;
  isEditMode: boolean;
  onPlanGoalChange: (value: string) => void;
}

export interface WeeklyPlanPostTypesSectionProps {
  form: UseFormReturn<WeeklyPlanFormValues>;
  watchedPostTypes: WeeklyPlanFormValues["postTypes"];
  watchedPlatform: string;
  maxDailyPosts: number;
  totalPostCount: number;
  isOverLimit: boolean;
  isPending: boolean;
  onPostTypeCountChange: (index: number, nextCount: number) => void;
}

export interface WeeklyPlanDialogViewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  isPending: boolean;
  brandDNASummary: string | null;
  formSection: WeeklyPlanFormSectionProps;
  goalSection: WeeklyPlanGoalSectionProps;
  postTypesSection: WeeklyPlanPostTypesSectionProps;
  onSubmit: (data: WeeklyPlanFormValues) => void;
}
