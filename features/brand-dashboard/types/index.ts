import type { ReactNode } from "react";
import type { Brand } from "@/features/brand/types";
import type { BrandPlan } from "@/features/brand-plan/types";
import type {
  AutomationLevel,
  AutomationStatusResponse,
  DashboardActivity,
  DashboardBrandsResponse,
  ToggleAutomationRequest,
} from "@/features/dashboard/types";

export interface ContentFormatStat {
  key: string;
  label: string;
  value: string;
  change: string;
  color: string;
  up: boolean;
}

export interface PlatformCardData {
  name: string;
  icon: ReactNode;
  value: string;
  change: string;
  up: boolean;
  data: { v: number }[];
}

export interface ConnectedAccount {
  name: string;
  icon: ReactNode;
  platform: string;
}

export type ContentChartPoint = Record<string, number | string>;

export interface GoalBreakdownPlatform {
  PlatformName: string;
  Role: string;
  ContentFocus: string;
}

export interface GoalBreakdownGoal {
  Goal: string;
  KPIs: string[];
}

export interface GoalBreakdownMilestone {
  Phase: string;
  Focus: string;
  TargetDate: string;
}

export interface GoalBreakdownRisk {
  Risk: string;
  MitigationStrategy: string;
}

export interface GoalBreakdown {
  StrategicTheme: string;
  TargetAudience: string;
  KeyPlatforms: GoalBreakdownPlatform[];
  GoalsAndKPIs: GoalBreakdownGoal[];
  TimelineAndMilestones: GoalBreakdownMilestone[];
  RiskFactors: GoalBreakdownRisk[];
}

export interface BrandOverviewData {
  brand: Brand | undefined;
  brandId: number | undefined;
  connectedAccounts: ConnectedAccount[];
  todaysPlan: BrandPlan | null;
  contentFormats: ContentFormatStat[];
  contentChartData: ContentChartPoint[];
  platformCards: PlatformCardData[];
  upcomingActivities: DashboardActivity[] | undefined;
  recentActivities: DashboardActivity[] | undefined;
  isRecentActivitiesLoading: boolean;
  automationStatus: AutomationStatusResponse | undefined;
  automationLevel: AutomationLevel;
  isStatusLoading: boolean;
  isTogglingFor: (match: Partial<ToggleAutomationRequest>) => boolean;
  handleToggleBrandAll: (enable: boolean) => void;
  handleToggleFeature: (feature: "generation" | "publish" | "reply", newValue: boolean) => void;
  brandsData: DashboardBrandsResponse | undefined;
  isChartLoading: boolean;
  isPageLoading: boolean;
  refetchUpcoming: () => void;
}
