import type { ConnectedPage } from "@/features/social-connections/facebook/types";
import type { UserPostPreference } from "@/features/social/user-preferences/types";

export type ToggleType = "post" | "comment";

export interface ToggleDialogState {
  isOpen: boolean;
  pageId?: string;
  pageName?: string;
  currentStatus?: boolean;
  type: ToggleType;
}

export interface PageItemProps {
  page: ConnectedPage;
  isConfigured: boolean;
  onToggleAutoPost: (pageId: string, pageName: string, currentStatus: boolean) => void;
  onToggleAutoComment: (pageId: string, pageName: string, currentStatus: boolean) => void;
}

export interface ToggleConfirmationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  type: ToggleType;
  pageName?: string;
  currentStatus?: boolean;
  isPending: boolean;
  onConfirm: () => void;
}

export interface PageTokenStatus {
  isConnected: boolean;
  isAutoGenerationEnabled: boolean;
  isAutoReplyPublishForComment: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export { type ConnectedPage, type UserPostPreference };
