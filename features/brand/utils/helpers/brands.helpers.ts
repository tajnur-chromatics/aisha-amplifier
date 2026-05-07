import type { OnboardingStatus } from "@/features/brand/types";
import type { BrandSummaryItem } from "@/features/dashboard/types";

export function getBrandStatus(brandSummary?: BrandSummaryItem): {
  label: string;
  dot: string;
  text: string;
} {
  if (!brandSummary) {
    return {
      label: "Unknown",
      dot: "bg-gray-500",
      text: "text-gray-300",
    };
  }

  if (brandSummary.hasPostGuardrailBlocked || brandSummary.hasPostPublishFailed || brandSummary.hasConnectionIssue) {
    return {
      label: "Issue",
      dot: "bg-red-500",
      text: "text-red-300",
    };
  }
  if (
    brandSummary.hasPostApprovalPending ||
    brandSummary.hasCommentMarkedCritical ||
    brandSummary.hasEngagementDropDetected
  ) {
    return {
      label: "Needs attention",
      dot: "bg-orange-500",
      text: "text-orange-300",
    };
  }
  return {
    label: "Running",
    dot: "bg-green-500",
    text: "text-green-300",
  };
}

export function isOnboardingComplete(data: OnboardingStatus): boolean {
  return (
    data.brandProfileGenerated &&
    data.brandPlanGenerated &&
    data.pages.length > 0 &&
    data.pages.every((p) => p.bentoSchedulerGenerated)
  );
}
