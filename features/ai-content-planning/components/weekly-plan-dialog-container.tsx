"use client";

import { format, isBefore } from "date-fns";
import { useEffect, useMemo } from "react";
import { useDayWisePagePlan } from "@/features/dashboard/hooks/use-day-wise-page-plan";
import { formatLocalDate } from "@/utils/date";
import { useConnectedPagesOptions } from "../hooks/use-connected-pages-options";
import { useWeeklyPlanForm, type WeeklyPlanFormValues } from "../hooks/use-weekly-plan-form";
import { useCreateWeeklyPlanItem, useUpdateWeeklyPlanItem } from "../hooks/use-weekly-plan-mutations";
import type { AdvanceContentCreationRequest } from "../types";
import { buildPostTypeJson } from "../utils/post-types";
import { WeeklyPlanDialogView } from "./weekly-plan-dialog-view";

interface WeeklyPlanDialogContainerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: number;
  item?: AdvanceContentCreationRequest;
}

export function WeeklyPlanDialogContainer({ open, onOpenChange, brandId, item }: WeeklyPlanDialogContainerProps) {
  const isEditMode = !!item;
  const createMutation = useCreateWeeklyPlanItem();
  const updateMutation = useUpdateWeeklyPlanItem();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const { connectedPages, getSelectedPage, getSelectedPagePref } = useConnectedPagesOptions(brandId);

  const { form, planGoal, setPlanGoal, today, maxDate } = useWeeklyPlanForm({
    open,
    isEditMode,
    item,
  });

  const watchedPageTokenId = form.watch("userPageTokenId");
  const watchedPlatform = form.watch("platform");
  const watchedTargetDate = form.watch("targetDate");

  const targetDateStr = watchedTargetDate ? format(watchedTargetDate, "yyyy-MM-dd") : "";

  const {
    data: dayWisePlanData,
    isLoading: isDayWisePlanLoading,
    error: dayWisePlanError,
  } = useDayWisePagePlan(
    {
      UserPageTokenId: watchedPageTokenId || 0,
      Platform: watchedPlatform || "",
      TargetDate: targetDateStr,
    },
    { enabled: !isEditMode && !!watchedPageTokenId && !!watchedPlatform && !!targetDateStr },
  );

  // Sync planGoal when API data changes (create mode only)
  useEffect(() => {
    if (isEditMode || !open) return;

    if (dayWisePlanError) {
      setPlanGoal("");
    } else if (dayWisePlanData) {
      setPlanGoal(dayWisePlanData.planGoal ?? "");
    }
  }, [isEditMode, open, dayWisePlanData, dayWisePlanError, setPlanGoal]);

  const disabledDateMatcher = (date: Date) => {
    return isBefore(date, today) || isBefore(maxDate, date);
  };

  const selectedPage = useMemo(() => {
    if (!watchedPageTokenId || !watchedPlatform) return null;
    return getSelectedPage(watchedPageTokenId, watchedPlatform);
  }, [watchedPageTokenId, watchedPlatform, getSelectedPage]);

  const selectedPagePref = useMemo(() => {
    if (!watchedPageTokenId) return null;
    return getSelectedPagePref(watchedPageTokenId);
  }, [watchedPageTokenId, getSelectedPagePref]);

  const watchedPostTypes = form.watch("postTypes");

  const maxDailyPosts = selectedPagePref?.maxDailyPosts ?? 8;
  const totalPostCount = watchedPostTypes.reduce((sum, postType) => sum + (postType.count ?? 0), 0);
  const isOverLimit = totalPostCount > maxDailyPosts;

  const brandDNASummary = useMemo(() => {
    if (!selectedPagePref) return null;

    const contentTypes = selectedPagePref.mainContent
      ? selectedPagePref.mainContent
          .split(",")
          .map((contentType) => contentType.trim())
          .filter(Boolean)
      : [];
    const subTopics = selectedPagePref.subContents
      ? selectedPagePref.subContents
          .split(",")
          .map((subTopic) => subTopic.trim())
          .filter(Boolean)
      : [];
    const targetAudience = selectedPagePref.targetAudience || "";

    if (!contentTypes.length && !subTopics.length && !targetAudience) {
      return null;
    }

    const parts: string[] = [];

    if (contentTypes.length) {
      parts.push(`Creating ${contentTypes.join(", ")} content`);
    }

    if (subTopics.length) {
      parts.push(`focusing on ${subTopics.join(", ")}`);
    }

    if (targetAudience) {
      parts.push(`for ${targetAudience}`);
    }

    return `${parts.join(", ")}.`;
  }, [selectedPagePref]);

  const handlePageChange = (value: string) => {
    const [platform, pageTokenIdStr] = value.split("|");
    const userPageTokenId = Number(pageTokenIdStr);

    form.setValue("userPageTokenId", userPageTokenId);
    form.setValue("platform", platform);
  };

  const handlePostTypeCountChange = (index: number, nextCount: number) => {
    form.setValue(`postTypes.${index}.count`, nextCount);
  };

  const handleSubmit = (data: WeeklyPlanFormValues) => {
    const total = data.postTypes.reduce((sum, postType) => sum + (Number(postType.count) || 0), 0);

    if (total > maxDailyPosts) return;

    const postTypeJson = buildPostTypeJson(data.postTypes);
    const targetDate = formatLocalDate(data.targetDate);

    if (isEditMode && item) {
      updateMutation.mutate(
        {
          advanceContentCreationRequestId: item.advanceContentCreationRequestId,
          targetDate,
          postType: postTypeJson,
          postingPlan: planGoal,
        },
        { onSuccess: () => onOpenChange(false) },
      );
      return;
    }

    createMutation.mutate(
      {
        userPageTokenId: data.userPageTokenId,
        platform: data.platform,
        targetDate,
        postType: postTypeJson,
        postingPlan: planGoal,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  const hasPlanGoalInputs = !!watchedPageTokenId && !!watchedPlatform && !!watchedTargetDate;

  return (
    <WeeklyPlanDialogView
      open={open}
      onOpenChange={onOpenChange}
      isEditMode={isEditMode}
      isPending={isPending}
      brandDNASummary={brandDNASummary}
      formSection={{
        form,
        connectedPages,
        selectedPage,
        pageSelectValue: watchedPageTokenId ? `${watchedPlatform}|${watchedPageTokenId}` : "",
        isEditMode,
        isPending,
        onPageChange: handlePageChange,
        disabledDateMatcher,
      }}
      goalSection={{
        planGoal,
        isDayWisePlanLoading,
        dayWisePlanError,
        hasPlanGoalInputs,
        isPending,
        isEditMode,
        onPlanGoalChange: setPlanGoal,
      }}
      postTypesSection={{
        form,
        watchedPostTypes,
        watchedPlatform,
        maxDailyPosts,
        totalPostCount,
        isOverLimit,
        isPending,
        onPostTypeCountChange: handlePostTypeCountChange,
      }}
      onSubmit={handleSubmit}
    />
  );
}
