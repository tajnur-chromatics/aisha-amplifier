"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { useConversationsContext } from "@/context/conversations-context";
import { useSignalRContext } from "@/context/signalr-context";
import { useConversation } from "@/hooks/chat/use-conversation";
import { AishaConversationAPI } from "@/services/aisha-conversation-api";
import type { ChatMention } from "@/types/reel-wizard";
import { extractUserPageTokenId } from "../utils/helpers";
import ConversationPresentation from "./conversation-presentation";
import type { PickerActions } from "./pickers/picker-actions-context";

interface ConversationContainerProps {
  convId: string;
}

export default function ConversationContainer({ convId }: ConversationContainerProps) {
  const router = useRouter();
  const params = useParams();
  const brandId = params.brandId as string;
  const initialBrandIdRef = useRef(brandId);
  const conversationId = parseInt(convId, 10);

  // Redirect to welcome page when brand changes mid-conversation
  useEffect(() => {
    if (brandId !== initialBrandIdRef.current) {
      router.replace(`/brands/${brandId}/aisha-ai`);
    }
  }, [brandId, router]);

  // Aisha-ai specific: extract userPageTokenId from conversation details
  const { refreshConversations } = useConversationsContext();
  const { userPageTokenId, setUserPageTokenId, onMessageReceived } = useSignalRContext();

  useEffect(() => {
    async function loadConversationDetails() {
      try {
        const conversation = await AishaConversationAPI.getConversation(conversationId);
        const tokenId = extractUserPageTokenId(conversation.partialParametersJson);
        if (tokenId !== null) {
          setUserPageTokenId(tokenId);
        }
      } catch (error) {
        console.error("Failed to load conversation details:", error);
      }
    }

    loadConversationDetails();
  }, [conversationId, setUserPageTokenId]);

  const {
    messages,
    isLoadingMessages,
    isTyping,
    agentProgress,
    progressUpdate,
    sendMessage,
    regenerate,
    cancelGeneration,
    updateCaption,
    handleFollowupClick,
    prompt,
    setPrompt,
    isSubmitting,
    brandMode,
    setBrandMode,
    markPickersStale,
  } = useConversation({
    conversationId,
    brandId,
    onFirstAssistantMessage: refreshConversations,
    onInsufficientCredits: () => router.push("/billing"),
  });

  // Hydrate brand mode from the conversation detail response (defaults to true)
  useEffect(() => {
    async function loadBrandMode() {
      try {
        const conversation = await AishaConversationAPI.getConversation(conversationId);
        if (typeof conversation.brandMode === "boolean") {
          setBrandMode(conversation.brandMode);
        }
      } catch (error) {
        console.error("Failed to load brand mode:", error);
      }
    }

    loadBrandMode();
  }, [conversationId, setBrandMode]);

  // Persist brand mode changes to the backend. We optimistically update local
  // state and revert on failure so the UI stays snappy.
  const handleBrandModeChange = useCallback(
    async (value: boolean) => {
      setBrandMode(value);
      try {
        await AishaConversationAPI.updateBrandMode(conversationId, value);
      } catch (error) {
        console.error("Failed to update brand mode:", error);
        toast.error("Failed to update brand mode");
        setBrandMode(!value);
      }
    },
    [conversationId, setBrandMode],
  );

  const pickerActions = useMemo<PickerActions>(() => {
    // sendMessage handles its own errors with toast notifications, but we guard
    // against unexpected throws so a rejection never leaves the user without feedback.
    const safeSend = (text: string, mentions?: ChatMention[]) => {
      sendMessage(text, mentions).catch((error) => {
        console.error("Picker send failed:", error);
        toast.error("Failed to send selection");
      });
    };
    return {
      onSelect: (mention: ChatMention) => {
        markPickersStale();
        safeSend(mention.label, [mention]);
      },
      onSkip: (skipText: string) => {
        markPickersStale();
        safeSend(skipText);
      },
      onSendText: (text: string) => {
        markPickersStale();
        safeSend(text);
      },
    };
  }, [sendMessage, markPickersStale]);

  if (isLoadingMessages) {
    return <ConversationSkeleton />;
  }

  return (
    <ConversationPresentation
      pickerActions={pickerActions}
      convId={convId}
      messages={messages}
      prompt={prompt}
      setPrompt={setPrompt}
      isSubmitting={isSubmitting || isTyping}
      onSubmit={sendMessage}
      isTyping={isTyping}
      onCaptionUpdate={updateCaption}
      onRegenerate={regenerate}
      onCancelGeneration={cancelGeneration}
      onFollowupClick={handleFollowupClick}
      userPageTokenId={userPageTokenId}
      agentProgress={agentProgress}
      progressUpdate={progressUpdate}
      onMessageReceived={onMessageReceived}
      brandMode={brandMode}
      setBrandMode={handleBrandModeChange}
    />
  );
}

function ConversationSkeleton() {
  return (
    <>
      <div className="flex-1 overflow-y-auto">
        <div className="w-full mx-auto pt-6 pb-2 px-4 space-y-6">
          {/* User message skeleton */}
          <div className="flex justify-end gap-1">
            <div className="max-w-[80%] space-y-2 pt-2">
              <Skeleton className="h-4 w-24 ml-auto mr-4" />
              <Skeleton className="h-5 w-100 ml-auto mr-4" />
            </div>
            <Skeleton className="w-11 h-11 rounded-full shrink-0" />
          </div>

          {/* Assistant message skeleton */}
          <div className="flex justify-start gap-1">
            <Skeleton className="w-11 h-11 rounded-full shrink-0" />
            <div className="max-w-[80%] space-y-2 pt-2">
              <Skeleton className="h-4 w-20 ml-4" />
              <div className="ml-4 space-y-2">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-100" />
              </div>
            </div>
          </div>

          {/* User message skeleton */}
          <div className="flex justify-end gap-1">
            <div className="max-w-[80%] space-y-2 pt-2">
              <Skeleton className="h-4 w-24 ml-auto mr-4" />
              <Skeleton className="h-5 w-100 ml-auto mr-4" />
            </div>
            <Skeleton className="w-11 h-11 rounded-full shrink-0" />
          </div>

          {/* Assistant message with content preview skeleton */}
          <div className="flex justify-start gap-1">
            <Skeleton className="w-11 h-11 rounded-full shrink-0" />
            <div className="max-w-[80%] space-y-2 pt-2">
              <Skeleton className="h-4 w-20 ml-4" />
              <div className="ml-4 space-y-2">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
              </div>
              {/* Content card skeleton */}
              <div className="ml-4 mt-3">
                <Skeleton className="h-[280px] w-[250px] max-w-sm rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Input skeleton */}
      <div className="border-t border-border bg-transparent">
        <div className="w-full px-4 py-4">
          <Skeleton className="h-[68px] w-full rounded-2xl" />
        </div>
      </div>
    </>
  );
}
