import { Building2, CreditCard, Languages, LayoutDashboard, type LucideIcon, ScrollText, Sparkles } from "lucide-react";

export type UserDetailTabKey =
  | "overview"
  | "brands"
  | "billing"
  | "ai-personas"
  | "page-preferences"
  | "data-collection-logs";

export interface UserDetailTabDef {
  key: UserDetailTabKey;
  label: string;
  icon: LucideIcon;
  legacySegment?: string;
}

export const USER_DETAIL_TABS: UserDetailTabDef[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "brands", label: "Brands", icon: Building2, legacySegment: "brands" },
  { key: "billing", label: "Billing", icon: CreditCard, legacySegment: "billing" },
  { key: "ai-personas", label: "AI Personas", icon: Sparkles, legacySegment: "ai-persona-profiles" },
  { key: "page-preferences", label: "Page Preferences", icon: Languages, legacySegment: "page-preferences" },
  {
    key: "data-collection-logs",
    label: "Data Collection Logs",
    icon: ScrollText,
    legacySegment: "data-collection-logs",
  },
];

const VALID_TAB_KEYS = new Set<UserDetailTabKey>(USER_DETAIL_TABS.map((tab) => tab.key));

export const getUserDetailTabHref = (userId: number, tab: UserDetailTabKey) => `/admin/users/${userId}?tab=${tab}`;

export const normalizeUserDetailTab = (tab: string | null | undefined): UserDetailTabKey => {
  if (tab && VALID_TAB_KEYS.has(tab as UserDetailTabKey)) {
    return tab as UserDetailTabKey;
  }

  return "overview";
};
