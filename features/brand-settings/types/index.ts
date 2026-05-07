import type { ReactNode } from "react";
import type { PageAutomationStatus } from "@/features/dashboard/types";

export type ToggleFeature = "generation" | "publish" | "reply" | "all";

export interface DisconnectTarget {
  type: "page" | "instagram" | "tiktok";
  id: string;
  userSocialTokenId?: number;
}

export interface ConnectedAccountItem {
  key: string;
  name: string;
  subtitle?: string;
  avatarUrl?: string;
  avatarFallbackClass: string;
  PlatformIcon: React.ComponentType<{ className?: string }>;
  badge?: ReactNode;
  status?: PageAutomationStatus;
  pageTokenId?: number;
  onToggle: (feature: ToggleFeature, newValue: boolean) => void;
  onDisconnect: () => void;
  isDisconnecting: boolean;
  cardTestId?: string;
  automationMasterTestId: string;
  disconnectTestId: string;
  featureToggleIdSuffix: string;
}

export interface ConnectedAccountGroup {
  label: string;
  colorClass: string;
  type: string;
  items: ConnectedAccountItem[];
}

export interface AvailableAccountItem {
  key: string;
  name: string;
  subtitle?: string;
  avatarUrl?: string;
  avatarFallbackClass: string;
  PlatformIcon: React.ComponentType<{ className?: string }>;
  badge?: ReactNode;
  onConnect: () => void;
  isConnecting: boolean;
  connectButtonClass: string;
  cardTestId?: string;
  accountGroup?: {
    name: string;
    totalPages: number;
    PlatformIcon: React.ComponentType<{ className?: string }>;
  };
  errorMessage?: string;
}

export interface AvailableAccountGroup {
  label: string;
  colorClass: string;
  type: string;
  count: number;
  items: AvailableAccountItem[];
}
