import type { Brand } from "@/features/brand/types";
import type { BrandPlan } from "@/features/brand-plan/types";
import type { PendingDecision } from "@/features/dashboard/types";

// --- Page-level data ---

export interface AIPlanningPageData {
  header: AIPlanningHeader;
  performance: PerformanceData;
  plan: PlanData;
  brand: Brand;
  contentQueue: ContentQueueDayGroup[];
  pendingDecisions: PendingDecision[];
}

export interface AIPlanningHeader {
  brandName: string;
  platformCount: number;
  isAutomationActive: boolean;
}

// --- Performance strip ---

export interface PerformanceCard {
  label: string;
  value: string;
  delta: string;
  isPositive: boolean;
  color: "green" | "purple" | "amber" | "red";
  /** Real data points for the sparkline (normalized 0-1). Falls back to decorative if empty. */
  sparklinePoints?: number[];
}

export interface PerformanceData {
  cards: PerformanceCard[];
}

// --- Plan section ---

export interface PlanData {
  brandPlan: BrandPlan | null;
  brandName: string;
  platforms: string[];
}

// --- Content queue ---

export type ContentQueueItemStatus = "ready" | "review" | "creating";

export interface ContentQueueItem {
  id: string;
  time: string;
  title: string;
  platform: string;
  contentType: string;
  status: ContentQueueItemStatus;
  meta: string;
  /** Original ISO date string for chronological sorting */
  sortDate: string;
}

export interface ContentQueueDayGroup {
  label: string;
  isCreating?: boolean;
  items: ContentQueueItem[];
}

// --- Reexport for convenience ---

export type { Brand } from "@/features/brand/types";
export type { BrandPlan } from "@/features/brand-plan/types";
export type { BrandSummaryItem, PendingDecision } from "@/features/dashboard/types";
export {
  type AdvanceContentCreationRequest,
  type AdvanceContentCreationRequestParams,
  AdvanceContentCreationRequestStatus,
  type CreateAdvanceContentRequest,
  type UpdateAdvanceContentRequest,
  type WeeklyPlanDayGroup,
} from "./advance-content-request";
