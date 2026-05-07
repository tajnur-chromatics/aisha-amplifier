"use client";

import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/auth/auth-context";
import { useConversationsContext } from "@/context/conversations-context";
import { useQuickChat } from "@/context/quick-chat-context";
import { useSignalRContext } from "@/context/signalr-context";
import { USER_CREDIT_QUERY_KEY } from "@/features/billing/hooks/use-user-credit";
import { PickerActionsProvider } from "@/features/content-assistant/components/pickers/picker-actions-context";
import { buildMessagePayload } from "@/features/content-assistant/utils/message-payload";
import { useConversation } from "@/hooks/chat/use-conversation";
import { useIsDrawerMode } from "@/hooks/use-drawer-mode";
import { useGenerationNotifications } from "@/hooks/use-generation-notifications";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { AishaConversationAPI } from "@/services/aisha-conversation-api";
import type { ChatMention } from "@/types/reel-wizard";
import { parseCreditError } from "@/utils/credit-errors";
import QuickChatHeader from "./quick-chat-header";
import { QuickChatHistoryModal } from "./quick-chat-history-modal";
import QuickChatInput from "./quick-chat-input";
import QuickChatMessages from "./quick-chat-messages";

export function QuickChatPanel() {
  const router = useRouter();
  const { brandId, isOpen, isExpanded, activeConversationId, setActiveConversationId, close, toggleExpanded } =
    useQuickChat();
  const { user } = useAuth();
  const { refreshConversations } = useConversationsContext();
  const isMobile = useIsMobile();
  const isDrawerMode = useIsDrawerMode();
  const { ensurePermission } = useGenerationNotifications();
  const { isConnected, connect, joinConversation, sendMessage: sendMessageViaContext } = useSignalRContext();

  const GAP = 12;

  const getExpandedWidth = useCallback(() => {
    const sidebarEl = document.querySelector('[data-sidebar="sidebar"]');
    const sidebarPx = sidebarEl ? sidebarEl.getBoundingClientRect().right : 0;
    const viewportWidth = document.documentElement.clientWidth;
    return viewportWidth - sidebarPx - GAP * 2;
  }, []);

  const getCollapsedWidth = useCallback(() => {
    const viewportWidth = document.documentElement.clientWidth;
    return Math.min(420, viewportWidth - GAP * 2);
  }, []);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [isSendingLocal, setIsSendingLocal] = useState(false);

  const queryClient = useQueryClient();

  const {
    messages: refinedMessages,
    isLoadingMessages,
    isTyping,
    agentProgress,
    regenerate,
    cancelGeneration,
    updateCaption,
    handleFollowupClick,
    prompt,
    setPrompt,
    setHistoricalMessages,
    addOptimisticUserMessage,
    brandMode,
    setBrandMode,
    markPickersStale,
  } = useConversation({
    conversationId: activeConversationId,
    brandId,
    minHistoricalMessages: 2,
    onFirstAssistantMessage: refreshConversations,
    onInsufficientCredits: () => router.push("/billing"),
  });

  const numberOfAssistantMessages = refinedMessages.filter((msg) => msg.role === "assistant").length;

  // Hydrate brand mode from conversation detail when an existing conversation is loaded.
  // Resets to default (true) when no conversation is active.
  useEffect(() => {
    if (!activeConversationId) {
      setBrandMode(true);
      return;
    }
    let cancelled = false;
    async function loadBrandMode() {
      try {
        const conversation = await AishaConversationAPI.getConversation(activeConversationId!);
        if (cancelled) return;
        if (typeof conversation.brandMode === "boolean") {
          setBrandMode(conversation.brandMode);
        }
      } catch (error) {
        console.error("Failed to load brand mode:", error);
      }
    }
    loadBrandMode();
    return () => {
      cancelled = true;
    };
  }, [activeConversationId, setBrandMode]);

  // Persist brand mode changes to the backend. For quick-chat the conversation
  // is lazily created on first send, so if there's no active conversation yet
  // we only update local state - the value will be sent inside the message
  // payload when the conversation is created.
  const handleBrandModeChange = useCallback(
    async (value: boolean) => {
      setBrandMode(value);
      if (!activeConversationId) return;
      try {
        await AishaConversationAPI.updateBrandMode(activeConversationId, value);
      } catch (error) {
        console.error("Failed to update brand mode:", error);
        toast.error("Failed to update brand mode");
        setBrandMode(!value);
      }
    },
    [activeConversationId, setBrandMode],
  );

  // Shared send helper that handles lazy conversation creation. Used by both
  // text submissions (handlePromptSubmit) and picker selections.
  const sendUserMessage = useCallback(
    async (displayText: string, mentions?: ChatMention[]) => {
      if (!isConnected) {
        try {
          await connect();
        } catch {
          toast.error("Not connected to conversation");
          return;
        }
      }

      const trimmed = displayText.trim();
      if (!trimmed || isSendingLocal) return;

      setIsSendingLocal(true);
      setPrompt("");
      ensurePermission();
      markPickersStale();

      const messagePayload = brandId ? buildMessagePayload(trimmed, String(brandId), brandMode, mentions) : trimmed;

      try {
        let conversationId = activeConversationId;
        if (!conversationId) {
          const result = await AishaConversationAPI.createConversation(String(brandId), brandMode);
          if (!result.isSuccess || !result.id) {
            throw new Error(result.message || "Failed to create conversation");
          }
          conversationId = result.id;
          setActiveConversationId(conversationId);
          await joinConversation(conversationId);
        }

        addOptimisticUserMessage(trimmed, conversationId);
        await sendMessageViaContext(conversationId, messagePayload);
      } catch (error) {
        console.error("Failed to send message:", error);
        const { isInsufficientCredits } = parseCreditError(error);

        if (isInsufficientCredits) {
          queryClient.invalidateQueries({ queryKey: USER_CREDIT_QUERY_KEY });
          toast.error("Insufficient credits. Please add credits to continue.", {
            action: { label: "Buy Credits", onClick: () => router.push("/billing") },
          });
        } else {
          toast.error("Failed to send message");
        }
        setPrompt(trimmed);
      } finally {
        setIsSendingLocal(false);
      }
    },
    [
      router,
      queryClient,
      isConnected,
      connect,
      isSendingLocal,
      brandId,
      brandMode,
      activeConversationId,
      setActiveConversationId,
      joinConversation,
      sendMessageViaContext,
      ensurePermission,
      setPrompt,
      addOptimisticUserMessage,
      markPickersStale,
    ],
  );

  const handlePromptSubmit = useCallback(
    (submittedPrompt: string) => sendUserMessage(submittedPrompt),
    [sendUserMessage],
  );

  // sendUserMessage handles its own errors, but we guard against unexpected
  // throws so a rejection never leaves the user without feedback.
  const safePickerSend = (text: string, mentions?: ChatMention[]) => {
    sendUserMessage(text, mentions).catch((error) => {
      console.error("Picker send failed:", error);
      toast.error("Failed to send selection");
    });
  };
  const pickerActions = {
    onSelect: (mention: ChatMention) => safePickerSend(mention.label, [mention]),
    onSkip: (skipText: string) => safePickerSend(skipText),
    onSendText: (text: string) => safePickerSend(text),
  };

  const handleHistorySelect = useCallback(
    (conversationId: number) => {
      setActiveConversationId(conversationId);
    },
    [setActiveConversationId],
  );

  const handleNewConversation = useCallback(() => {
    setActiveConversationId(null);
    setHistoricalMessages([]);
    setPrompt("");
  }, [setActiveConversationId, setHistoricalMessages, setPrompt]);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.aside
              layout
              key="quick-chat-panel"
              initial={{ width: 0, opacity: 0 }}
              animate={{
                width: isExpanded ? getExpandedWidth() : getCollapsedWidth(),
                opacity: 1,
              }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              className={cn(
                "flex flex-col h-[calc(100vh-88px)] sm:h-[calc(100vh-106px)] bg-white/80 dark:bg-[#1a1a1a]/90 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_8px_40px_-12px_rgba(0,0,0,0.15),0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[0_8px_40px_-12px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.04)] overflow-hidden shrink-0 rounded-2xl",
                isDrawerMode || isExpanded
                  ? "fixed top-[76px] sm:top-[88px] right-3 z-30"
                  : "sticky top-[76px] sm:top-[88px] right-0 z-20",
              )}
              aria-label="Quick chat"
              data-testid="quick-chat-panel"
            >
              <QuickChatHeader
                isMobile={isMobile}
                isExpanded={isExpanded}
                activeConversationId={activeConversationId}
                onToggle={toggleExpanded}
                onNewConversation={handleNewConversation}
                onChatHistoryClick={setHistoryOpen}
                close={close}
              />

              <PickerActionsProvider value={pickerActions}>
                <QuickChatMessages
                  isTyping={isTyping}
                  isLoadingMessages={isLoadingMessages}
                  allMessages={refinedMessages}
                  user={user}
                  activeConversationId={activeConversationId}
                  onCaptionUpdate={updateCaption}
                  onRegenerate={regenerate}
                  onCancelGeneration={cancelGeneration}
                  onFollowupClick={activeConversationId ? handleFollowupClick : handlePromptSubmit}
                  agentProgress={agentProgress}
                />
              </PickerActionsProvider>

              <QuickChatInput
                isSubmitting={isSendingLocal}
                prompt={prompt}
                setPrompt={setPrompt}
                onSend={handlePromptSubmit}
                brandMode={brandMode}
                setBrandMode={handleBrandModeChange}
              />

              <QuickChatHistoryModal
                numberOfAssistantMessages={numberOfAssistantMessages}
                open={historyOpen}
                onOpenChange={setHistoryOpen}
                onSelectConversation={handleHistorySelect}
                onNewConversation={handleNewConversation}
              />
            </motion.aside>

            {(isExpanded || isDrawerMode) && (
              <motion.div
                key="quick-chat-backdrop"
                className={cn("fixed inset-0 sm:mr-3", isExpanded ? "z-29 bg-background/60" : "z-29 bg-background/40")}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={isExpanded ? toggleExpanded : close}
              />
            )}
          </>
        )}
      </AnimatePresence>
    </>
  );
}
