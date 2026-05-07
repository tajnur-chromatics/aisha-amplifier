import { AgentProgressStep } from "@/types/aisha-chat";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  bentoMessageId?: number;
  bentoAIContentId?: number;
  isGenerating?: boolean;
  actionTriggered?: string | null;
  generationStatus?: "Pending" | "Processing" | "Completed" | "Failed" | "Cancelled" | null;
  linkedGenerationType?: string | null;
  instagramPreview?: {
    imageUrl: string;
    caption: string;
    customPostGeneratorId?: number;
    bentoAIContentId?: number;
  };
  instagramReelPreview?: {
    videoUrl: string;
    thumbnailUrl?: string;
    caption: string;
    customPostGeneratorId?: number;
    bentoAIContentId?: number;
  };
  facebookPostPreview?: {
    content: string;
    customPostGeneratorId?: number;
    bentoAIContentId?: number;
  };
  isStreaming?: boolean;
  // Follow-up queries for assistant messages
  aiFollowupQueries?: string[];
  userFollowupQueries?: string[];
  agentSteps?: AgentProgressStep[];
  conversationId?: number;
}
