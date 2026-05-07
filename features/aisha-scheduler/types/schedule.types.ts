import type { PostType } from "@/features/scheduling/types";

export type TimingMode = "ai" | "manual";
export type PlatformKey = "facebook" | "instagram" | "tiktok";

export interface AccountSelection {
  checked: boolean;
  whenToPublish?: string;
  manualDate?: Date;
  manualTime?: string;
}

export interface ScheduleResult {
  platform: string;
  accountName: string;
  success: boolean;
  error?: string;
}

export interface AiTimeOption {
  value: string;
  label: string;
  confidence: number;
}

export interface AiSuggestion {
  text: string;
  matches: boolean;
}

export interface ScheduleItem {
  platform: string;
  accountName: string;
  userPageTokenId: number;
  whenToPublish: string;
}

export interface ConflictItem {
  platform: string;
  accountName: string;
  whenToPublish: string;
  userPageTokenId: number;
  bentoAIContentId: number;
}

export interface CreateScheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  postType: PostType;
  caption: string;
  platforms?: string[];
  imageUrl?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  customImageGeneratorId?: number;
  customPostGeneratorId?: number;
  customReelGeneratorId?: number;
  bentoAIContentId?: number;
  onScheduleSuccess?: () => void;
  onSaveContent?: () => Promise<number>;
}
