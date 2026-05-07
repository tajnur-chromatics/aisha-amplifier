"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { BrandDNAInfo } from "./brand-dna-info";
import { PageAvatar } from "./page-avatar";
import { PostTypeCounterRow } from "./post-type-counter-row";
import type {
  WeeklyPlanDialogViewProps,
  WeeklyPlanFormSectionProps,
  WeeklyPlanGoalSectionProps,
  WeeklyPlanPostTypesSectionProps,
} from "./weekly-plan-dialog-types";

const POST_TYPE_OPTIONS = [
  { value: "Text", label: "Text" },
  { value: "Image", label: "Image" },
  { value: "Video", label: "Video (max 1)" },
];

export function WeeklyPlanDialogView({
  open,
  onOpenChange,
  isEditMode,
  isPending,
  brandDNASummary,
  formSection,
  goalSection,
  postTypesSection,
  onSubmit,
}: WeeklyPlanDialogViewProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[750px] max-h-[90vh] flex flex-col"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Edit Plan Item" : "Add Plan Item"}</DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update the content plan for this entry."
              : "Create a new content plan entry for a connected page."}
          </DialogDescription>
        </DialogHeader>

        <Form {...formSection.form}>
          <form
            onSubmit={formSection.form.handleSubmit(onSubmit)}
            className="flex flex-col min-h-0 flex-1"
            data-testid="weekly-plan-form"
          >
            <div className="space-y-4 overflow-y-auto flex-1 py-2 px-1">
              <PageSelectField {...formSection} />
              <TargetDateField {...formSection} />
              <PlanGoalField {...goalSection} />
              {brandDNASummary && <BrandDNAInfo summary={brandDNASummary} />}
              <PostTypesSection {...postTypesSection} />
            </div>

            <DialogFooter className="pt-4 border-t border-border shrink-0">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || postTypesSection.isOverLimit} data-testid="submit-plan-item">
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {isEditMode ? "Saving..." : "Creating..."}
                  </>
                ) : isEditMode ? (
                  "Save Changes"
                ) : (
                  "Create"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function PageSelectField({
  form,
  connectedPages,
  selectedPage,
  pageSelectValue,
  isEditMode,
  isPending,
  onPageChange,
}: WeeklyPlanFormSectionProps) {
  return (
    <FormField
      control={form.control}
      name="userPageTokenId"
      render={() => (
        <FormItem>
          <FormLabel>
            Page / Account <span className="text-destructive">*</span>
          </FormLabel>
          <FormControl>
            <Select value={pageSelectValue} onValueChange={onPageChange} disabled={isEditMode || isPending}>
              <SelectTrigger className="w-full bg-white/20 dark:bg-white/5" data-testid="page-select">
                {selectedPage ? (
                  <PageAvatar page={selectedPage} />
                ) : (
                  <SelectValue placeholder="Select a page or account" />
                )}
              </SelectTrigger>
              <SelectContent>
                {connectedPages.map((page) => (
                  <SelectItem
                    key={`${page.userPageTokenId}-${page.platform}`}
                    value={`${page.platform}|${page.userPageTokenId}`}
                  >
                    <PageAvatar page={page} />
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function TargetDateField({
  form,
  disabledDateMatcher,
}: Pick<WeeklyPlanFormSectionProps, "form" | "disabledDateMatcher">) {
  return (
    <FormField
      control={form.control}
      name="targetDate"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            Target Date <span className="text-destructive">*</span>
          </FormLabel>
          <FormControl>
            <DatePicker
              value={field.value}
              onChange={field.onChange}
              placeholder="Pick a date"
              disabled={disabledDateMatcher}
              className="rounded-md bg-white/20 dark:bg-white/5"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function PlanGoalField({
  planGoal,
  isDayWisePlanLoading,
  dayWisePlanError,
  hasPlanGoalInputs,
  isPending,
  isEditMode,
  onPlanGoalChange,
}: WeeklyPlanGoalSectionProps) {
  return (
    <FormItem>
      <FormLabel>Plan Goal</FormLabel>
      <p className={cn("text-xs text-muted-foreground", { hidden: isEditMode })}>
        {isDayWisePlanLoading
          ? "Loading plan goal..."
          : dayWisePlanError
            ? "No AI-generated plan for this date yet. You can write your own below."
            : hasPlanGoalInputs
              ? "AI-generated plan goal for the selected date"
              : "Select a page and date to load the plan goal"}
      </p>
      <div className="relative">
        <FormControl>
          <Textarea
            placeholder={
              isDayWisePlanLoading
                ? "Loading..."
                : dayWisePlanError
                  ? "Write your plan goal here..."
                  : hasPlanGoalInputs
                    ? "Plan goal will appear here..."
                    : "Select a page and target date first..."
            }
            value={planGoal}
            onChange={(event) => onPlanGoalChange(event.target.value)}
            disabled={isPending || isDayWisePlanLoading || !hasPlanGoalInputs}
            data-testid="plan-goal-input"
            className="resize-none transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:ring-offset-0"
            rows={3}
          />
        </FormControl>
        {isDayWisePlanLoading && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] rounded-md flex items-center justify-center">
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-lg shadow-lg border border-border">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span className="text-sm font-medium text-foreground">Loading AI plan...</span>
            </div>
          </div>
        )}
      </div>
    </FormItem>
  );
}

function PostTypesSection({
  form,
  watchedPostTypes,
  watchedPlatform,
  maxDailyPosts,
  totalPostCount,
  isOverLimit,
  isPending,
  onPostTypeCountChange,
}: WeeklyPlanPostTypesSectionProps) {
  return (
    <div>
      <FormLabel>
        Post Types <span className="text-destructive">*</span>
        {maxDailyPosts > 0 && (
          <span className="ml-1.5 text-muted-foreground font-normal">
            ({totalPostCount}/{maxDailyPosts} posts)
          </span>
        )}
      </FormLabel>
      <div className="space-y-2 mt-1.5">
        {POST_TYPE_OPTIONS.map((option, index) => {
          const isInstagram = watchedPlatform === "instagram";
          const isTextPost = option.value === "Text";

          if (isInstagram && isTextPost) return null;

          const currentCount = Number(watchedPostTypes[index]?.count) || 0;
          const otherTotal = watchedPostTypes.reduce(
            (sum: number, postType, currentIndex) =>
              currentIndex !== index ? sum + (Number(postType.count) || 0) : sum,
            0,
          );
          const rowMax = Math.max(0, maxDailyPosts - otherTotal);
          const effectiveMax = option.value === "Video" ? Math.min(1, rowMax) : rowMax;

          return (
            <PostTypeCounterRow
              key={option.value}
              label={option.label}
              value={currentCount}
              max={effectiveMax}
              isVideo={option.value === "Video"}
              onIncrement={() => onPostTypeCountChange(index, currentCount + 1)}
              onDecrement={() => onPostTypeCountChange(index, currentCount - 1)}
              disabled={isPending}
            />
          );
        })}
      </div>
      <FormField
        control={form.control}
        name="postTypes"
        render={() => (
          <FormItem>
            <FormMessage />
          </FormItem>
        )}
      />
      {isOverLimit && (
        <p className="text-xs text-destructive mt-1.5">
          Total number of posts ({totalPostCount}) should not exceed the daily limit of {maxDailyPosts}.
        </p>
      )}
    </div>
  );
}
