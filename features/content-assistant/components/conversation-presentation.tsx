"use client";

import { useEffect, useRef } from "react";
import type {
  AgentProgressState,
  AgentProgressStep,
  MessageReceivedResponse,
  ProgressUpdateResponse,
} from "@/types/aisha-chat";
import ConversationInput from "./conversation-input";
import MessageContainer from "./message-container";
import { type PickerActions, PickerActionsProvider } from "./pickers/picker-actions-context";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  bentoMessageId?: number;
  isGenerating?: boolean;
  actionTriggered?: string | null;
  generationStatus?: "Pending" | "Processing" | "Completed" | "Failed" | "Cancelled" | null;
  // Follow-up queries for assistant messages
  linkedGenerationType?: string | null;
  aiFollowupQueries?: string[];
  userFollowupQueries?: string[];
  agentSteps?: AgentProgressStep[];
}

interface ConversationPresentationProps {
  convId: string;
  messages: Message[];
  prompt: string;
  setPrompt: (prompt: string) => void;
  isSubmitting: boolean;
  onSubmit: (prompt: string) => void;
  isTyping?: boolean;
  onCaptionUpdate?: (messageId: string, newCaption: string, newMediaUrl?: string) => void;
  onRegenerate?: (bentoMessageId: number) => void;
  onCancelGeneration?: (bentoMessageId: number) => void;
  onFollowupClick?: (query: string) => void;
  userPageTokenId?: number | null;
  agentProgress?: AgentProgressState | null;
  progressUpdate?: ProgressUpdateResponse | null;
  onMessageReceived?: (handler: (response: MessageReceivedResponse) => void) => () => void;
  brandMode: boolean;
  setBrandMode: (value: boolean) => void;
  pickerActions: PickerActions;
}

export default function ConversationPresentation({
  convId,
  messages,
  prompt,
  setPrompt,
  isSubmitting,
  onSubmit,
  isTyping = false,
  onCaptionUpdate,
  onRegenerate,
  onCancelGeneration,
  onFollowupClick,
  userPageTokenId,
  agentProgress,
  progressUpdate,
  onMessageReceived,
  brandMode,
  setBrandMode,
  pickerActions,
}: ConversationPresentationProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const prevStateRef = useRef({
    convId: null as string | null,
    messageCount: 0,
    lastSignature: "",
    isInitial: true,
  });

  const hasGeneratingMessage = messages.some((m) => m.isGenerating);

  // Identity hash for the last message — picks up in-place finalization (streaming
  // message swapped to its final content), agent step / picker accretion, and
  // generation status flips. Without this we only auto-scroll on length growth,
  // which misses the case where a streaming bubble is replaced in place.
  const last = messages[messages.length - 1];
  const lastSignature = last
    ? `${last.id}|${last.bentoMessageId ?? ""}|${last.content?.length ?? 0}|${last.agentSteps?.length ?? 0}|${last.generationStatus ?? ""}`
    : "";

  // Auto-scroll to bottom when new messages arrive, the latest message changes,
  // AI is typing, user is typing, or content is generating.
  useEffect(() => {
    const prev = prevStateRef.current;
    const isNewConversation = prev.convId !== null && convId !== prev.convId;
    const hasNewMessage = messages.length > prev.messageCount;
    const lastChanged = lastSignature !== "" && lastSignature !== prev.lastSignature;
    const isInitialLoad = prev.isInitial && messages.length > 0;

    const shouldScroll =
      isInitialLoad ||
      isNewConversation ||
      hasNewMessage ||
      lastChanged ||
      isTyping ||
      isSubmitting ||
      hasGeneratingMessage;

    if (shouldScroll && messagesEndRef.current) {
      const behavior = isInitialLoad || isNewConversation ? "instant" : "smooth";
      messagesEndRef.current.scrollIntoView({ behavior, block: "end" });
    }

    prevStateRef.current = {
      convId,
      messageCount: messages.length,
      lastSignature,
      isInitial: false,
    };
  }, [convId, messages.length, lastSignature, isTyping, isSubmitting, hasGeneratingMessage]);

  return (
    <>
      {/* Scrollable conversation container */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
        <div className="w-full mx-auto pt-6 pb-2 px-4">
          <PickerActionsProvider value={pickerActions}>
            <MessageContainer
              messages={messages}
              isTyping={isTyping}
              conversationId={parseInt(convId, 10)}
              agentProgress={agentProgress}
              progressUpdate={progressUpdate}
              onMessageReceived={onMessageReceived}
              onCaptionUpdate={onCaptionUpdate}
              onRegenerate={onRegenerate}
              onCancelGeneration={onCancelGeneration}
              onFollowupClick={onFollowupClick}
            />
          </PickerActionsProvider>
          {/* Invisible div for scroll target */}
          <div ref={messagesEndRef} className="h-16 shrink-0" />
        </div>
      </div>

      {/* Fixed input component at bottom */}
      <div className="border-t border-border bg-transparent">
        <div className="w-full px-4 py-4">
          <ConversationInput
            prompt={prompt}
            setPrompt={setPrompt}
            isSubmitting={isSubmitting}
            onSubmit={onSubmit}
            userPageTokenId={userPageTokenId}
            brandMode={brandMode}
            setBrandMode={setBrandMode}
          />
        </div>
      </div>
    </>
  );
}
