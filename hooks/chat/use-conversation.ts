"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useSignalRContext } from "@/context/signalr-context";
import { USER_CREDIT_QUERY_KEY } from "@/features/billing/hooks/use-user-credit";
import type { Message } from "@/features/content-assistant/types";
import { buildMessagePayload } from "@/features/content-assistant/utils/message-payload";
import { useGenerationNotifications } from "@/hooks/use-generation-notifications";
import { AishaConversationAPI } from "@/services/aisha-conversation-api";
import type { AgentProgressState, AgentProgressStep, ChatMessage, ProgressUpdateResponse } from "@/types/aisha-chat";
import { AgentErrorType, contentTypeToString } from "@/types/aisha-chat";
import type { ChatMention } from "@/types/reel-wizard";
import { parseCreditError } from "@/utils/credit-errors";
import { deduplicateMessages } from "./utils/deduplicate-messages";
import { parseApiMessages } from "./utils/parse-api-messages";
import { transformMessages } from "./utils/transform-messages";

interface UseConversationOptions {
  conversationId: number | null;
  brandId: string | number | null;
  /**
   * Minimum number of historical messages required before merging with realtime.
   * Quick-chat uses 2 (skips the single greeting), aisha-ai uses 0 (always merge).
   * @default 0
   */
  minHistoricalMessages?: number;
  /**
   * Called once when the first assistant response completes for a new conversation.
   * Useful for refreshing the conversation list to pick up the backend-generated title.
   */
  onFirstAssistantMessage?: () => void;
  /**
   * Called when a request fails due to insufficient credits.
   * The caller (component layer) should navigate to /billing via router.push.
   */
  onInsufficientCredits?: () => void;
}

interface UseConversationReturn {
  messages: Message[];
  isLoadingMessages: boolean;
  isTyping: boolean;
  agentProgress: AgentProgressState | null;
  isStreaming: boolean;
  progressUpdate: ProgressUpdateResponse | null;
  sendMessage: (prompt: string, mentions?: ChatMention[]) => Promise<void>;
  regenerate: (bentoMessageId: number) => Promise<void>;
  cancelGeneration: (bentoMessageId: number) => Promise<void>;
  updateCaption: (messageId: string, newCaption: string, newMediaUrl?: string) => void;
  handleFollowupClick: (query: string) => void;
  prompt: string;
  setPrompt: (value: string) => void;
  isSubmitting: boolean;
  setHistoricalMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  addOptimisticUserMessage: (content: string, convId?: number) => void;
  brandMode: boolean;
  setBrandMode: (value: boolean) => void;
  markPickersStale: () => void;
}

export function useConversation({
  conversationId,
  brandId,
  minHistoricalMessages = 0,
  onFirstAssistantMessage,
  onInsufficientCredits,
}: UseConversationOptions): UseConversationReturn {
  const { notifyGenerationComplete, ensurePermission } = useGenerationNotifications();

  const {
    isConnected,
    connect,
    sendMessage: sendMessageViaContext,
    joinConversation,
    leaveConversation,
    regenerateResponse,
    cancelGeneration: cancelGenerationViaContext,
    // Event subscriptions (raw service.on wrappers)
    onMessageReceived,
    onContentReady,
    onGenerationFailed,
    onGenerationCancelled,
    onTypingIndicator,
    onProgressUpdate,
    onAgentProgress,
    onAgentComplete,
    onAgentError,
    onAgentStreamToken,
    onGenerationProgress,
  } = useSignalRContext();

  const queryClient = useQueryClient();

  // -- Per-conversation state --
  const [prompt, setPrompt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [brandMode, setBrandMode] = useState(true);
  const [historicalMessages, setHistoricalMessages] = useState<ChatMessage[]>([]);
  const [realtimeMessages, setRealtimeMessages] = useState<ChatMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [agentProgress, setAgentProgress] = useState<AgentProgressState | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [progressUpdate, setProgressUpdate] = useState<ProgressUpdateResponse | null>(null);

  // Refs for streaming (avoid stale closures)
  const streamingTextRef = useRef("");
  const isStreamingRef = useRef(false);
  const agentProgressRef = useRef<AgentProgressState | null>(null);
  // Stores the error message from agentError so onMessageReceived can display it
  const pendingAgentErrorMessageRef = useRef<string | null>(null);

  // Track first assistant response for conversation title refresh
  const firstAssistantFiredRef = useRef(false);
  const onFirstAssistantMessageRef = useRef(onFirstAssistantMessage);
  onFirstAssistantMessageRef.current = onFirstAssistantMessage;

  useEffect(() => {
    agentProgressRef.current = agentProgress;
  }, [agentProgress]);

  // Helper: check if event belongs to this conversation
  const isMyConversation = useCallback(
    (eventConvId: number | undefined | null) => {
      if (!eventConvId) return true; // Generic event (no conversation ID) - accept
      if (!conversationId) return false; // No active conversation - reject targeted events
      return eventConvId === conversationId;
    },
    [conversationId],
  );

  // Reset all local state when switching between conversations
  const prevConversationIdRef = useRef<number | null>(conversationId);
  useEffect(() => {
    const prev = prevConversationIdRef.current;
    prevConversationIdRef.current = conversationId;

    // Skip reset when going from null -> ID (first message / lazy creation)
    if (prev === null && conversationId !== null) return;

    setRealtimeMessages([]);
    setHistoricalMessages([]);
    setIsTyping(false);
    setAgentProgress(null);
    setIsStreaming(false);
    setProgressUpdate(null);
    streamingTextRef.current = "";
    isStreamingRef.current = false;
    firstAssistantFiredRef.current = false;
  }, [conversationId]);

  // -- Subscribe to ALL SignalR events for this conversation --
  useEffect(() => {
    // messageReceived: new message from backend
    const unsubMessageReceived = onMessageReceived((response) => {
      const eventConvId = response.conversationId ?? agentProgressRef.current?.conversationId;
      if (!isMyConversation(eventConvId)) return;

      const generationId = response.generationStatus?.generationId;
      const linkedGenerationId =
        typeof generationId === "number"
          ? generationId
          : generationId
            ? parseInt(generationId, 10)
            : response.linkedGenerationId;

      // Consume the pending agent error message so this assistant response shows the dynamic error text
      const agentErrorContent =
        response.role === "assistant" && pendingAgentErrorMessageRef.current
          ? pendingAgentErrorMessageRef.current
          : null;
      if (agentErrorContent) {
        pendingAgentErrorMessageRef.current = null;
      }

      const message: ChatMessage = {
        id: `${Date.now()}-${Math.random()}`,
        role: response.role,
        content: agentErrorContent ?? response.message,
        timestamp: new Date(response.createdAt),
        generatedContent: response.generationStatus?.content ?? undefined,
        isGenerating: response.generationStatus?.status === "Pending",
        linkedGenerationType: response.generationStatus?.type || response.linkedGenerationType,
        linkedGenerationId: linkedGenerationId ?? undefined,
        bentoMessageId: response.messageId ?? undefined,
        actionTriggered: response.actionTriggered,
        requiresMoreInfo: response.requiresMoreInfo,
        nextQuestion: response.nextQuestion,
        generationStatus: response.generationStatus?.status || null,
        aiFollowupQueries: response.data?.aiFollowupQueries,
        userFollowupQueries: response.data?.userFollowupQueries,
        conversationId: eventConvId ?? conversationId ?? undefined,
      };

      setRealtimeMessages((prev) => {
        // Skip duplicates by messageId
        if (response.messageId && prev.some((m) => m.bentoMessageId === response.messageId)) {
          return prev;
        }

        if (response.role === "assistant") {
          // Finalize streaming message if one exists
          const streamingIdx = prev.findIndex((m) => m.isStreaming);
          if (streamingIdx !== -1) {
            // Guard against clock skew: the finalized timestamp must not sort before any user message
            const serverTs = new Date(response.createdAt);
            const latestUserTs = prev
              .slice(0, streamingIdx)
              .filter((m) => m.role === "user")
              .reduce((max, m) => Math.max(max, m.timestamp.getTime()), 0);
            const safeTs =
              latestUserTs > 0 && serverTs.getTime() <= latestUserTs ? new Date(latestUserTs + 1) : serverTs;

            const updated = [...prev];
            updated[streamingIdx] = {
              ...updated[streamingIdx],
              ...(agentErrorContent && { content: agentErrorContent }),
              isStreaming: false,
              bentoMessageId: response.messageId ?? undefined,
              timestamp: safeTs,
              aiFollowupQueries: response.data?.aiFollowupQueries,
              userFollowupQueries: response.data?.userFollowupQueries,
              generationStatus: response.generationStatus?.status || null,
              linkedGenerationType: response.generationStatus?.type || response.linkedGenerationType,
              isGenerating: response.generationStatus?.status === "Pending",
              actionTriggered: response.actionTriggered,
              requiresMoreInfo: response.requiresMoreInfo,
              nextQuestion: response.nextQuestion,
            };
            streamingTextRef.current = "";
            isStreamingRef.current = false;
            setIsStreaming(false);
            return updated;
          }

          // If still streaming but no streaming message found, skip (streaming was already handled)
          if (isStreamingRef.current || streamingTextRef.current) {
            streamingTextRef.current = "";
            isStreamingRef.current = false;
            setIsStreaming(false);
            return prev;
          }
        }

        // Reconcile optimistic user message with server ack
        if (response.role === "user" && response.messageId) {
          const optimisticIdx = prev.findLastIndex((m) => m.role === "user" && !m.bentoMessageId);
          if (optimisticIdx !== -1) {
            const updated = [...prev];
            updated[optimisticIdx] = {
              ...updated[optimisticIdx],
              bentoMessageId: response.messageId,
              timestamp: new Date(response.createdAt),
            };
            return updated;
          }
        }

        // Guard against clock skew: a new assistant message must not sort before the latest user message
        if (response.role === "assistant") {
          const latestUserTs = prev
            .filter((m) => m.role === "user")
            .reduce((max, m) => Math.max(max, m.timestamp.getTime()), 0);
          if (latestUserTs > 0 && message.timestamp.getTime() <= latestUserTs) {
            return [...prev, { ...message, timestamp: new Date(latestUserTs + 1) }];
          }
        }

        return [...prev, message];
      });

      setIsTyping(false);
      setProgressUpdate(null);
    });

    // contentReady: content generation complete
    const unsubContentReady = onContentReady((data) => {
      if (!data || typeof data !== "object") return;
      if (!isMyConversation(data.conversationId)) return;

      const textContent = typeof data.textContent === "string" ? data.textContent : undefined;
      const mediaUrl = typeof data.mediaUrl === "string" ? data.mediaUrl : undefined;
      const bentoAIContentId = typeof data.bentoAIContentId === "number" ? data.bentoAIContentId : undefined;

      const resolvedType = contentTypeToString(data.contentType);

      // Update both message arrays (target whichever has the matching message)
      const updateMessages = (prev: ChatMessage[]) => {
        let targetIndex = -1;

        if (data.messageId) {
          targetIndex = prev.findIndex((msg) => msg.bentoMessageId === data.messageId);
        }
        if (targetIndex === -1 && bentoAIContentId) {
          targetIndex = prev.findIndex(
            (msg) => msg.linkedGenerationId === bentoAIContentId || msg.bentoAIContentId === bentoAIContentId,
          );
        }
        if (targetIndex === -1) {
          for (let i = prev.length - 1; i >= 0; i--) {
            if (prev[i].isGenerating || prev[i].isStreaming) {
              targetIndex = i;
              break;
            }
          }
        }
        // Ultimate fallback: last assistant message without completed content
        if (targetIndex === -1) {
          for (let i = prev.length - 1; i >= 0; i--) {
            if (prev[i].role === "assistant" && !prev[i].url && !prev[i].generatedContent) {
              targetIndex = i;
              break;
            }
          }
        }

        if (targetIndex !== -1) {
          const target = prev[targetIndex];
          const newPrev = [...prev];
          newPrev[targetIndex] = {
            ...target,
            isGenerating: false,
            bentoAIContentId: data.bentoAIContentId,
            bentoMessageId: data.messageId ?? target.bentoMessageId,
            generationStatus: data.error ? "Failed" : "Completed",
            content: textContent || target.content,
            generatedContent: textContent ? { generatedContent: textContent } : target.generatedContent,
            url: mediaUrl ?? target.url,
            linkedGenerationType: resolvedType || target.linkedGenerationType,
            linkedGenerationId: bentoAIContentId || target.linkedGenerationId,
            actionTriggered: resolvedType || target.actionTriggered || "ContentGeneration",
          };
          return newPrev;
        }
        return prev;
      };

      setRealtimeMessages(updateMessages);
      setHistoricalMessages(updateMessages);

      setIsTyping(false);
      setProgressUpdate(null);

      if (data.error) return;

      // Toast notifications
      const typeName = (resolvedType || "").toLowerCase();
      const isPostFailed = textContent?.startsWith("❌");

      if (typeName === "image") {
        if (mediaUrl) {
          toast.success("Image generated successfully!");
          notifyGenerationComplete("image");
        }
      } else if (typeName === "reel") {
        if (mediaUrl) {
          toast.success("Reel generated successfully!");
          notifyGenerationComplete("reel");
        }
      } else if (typeName === "post") {
        if (!isPostFailed) {
          toast.success("Post generated successfully!");
          notifyGenerationComplete("post");
        }
      } else if (!isPostFailed && (mediaUrl || textContent)) {
        toast.success("Content generated successfully!");
        notifyGenerationComplete(typeName || "content");
      }

      if (!firstAssistantFiredRef.current) {
        firstAssistantFiredRef.current = true;
        onFirstAssistantMessageRef.current?.();
      }
    });

    // generationFailed
    const unsubGenerationFailed = onGenerationFailed((data) => {
      if (!isMyConversation(data.conversationId)) return;

      toast.error(`Generation failed: ${data.error}`);
      setIsTyping(false);
      setProgressUpdate(null);

      const updateFailed = (prev: ChatMessage[]) => {
        let targetIndex = -1;
        if (data.messageId) {
          targetIndex = prev.findIndex((msg) => msg.bentoMessageId === data.messageId && msg.isGenerating);
        }
        if (targetIndex === -1) {
          for (let i = prev.length - 1; i >= 0; i--) {
            if (prev[i].isGenerating) {
              targetIndex = i;
              break;
            }
          }
        }
        if (targetIndex !== -1) {
          const target = prev[targetIndex];
          const newPrev = [...prev];
          newPrev[targetIndex] = {
            ...target,
            isGenerating: false,
            generationStatus: "Failed",
            content: target.content + "\n\n⚠️ Generation failed: " + data.error,
          };
          return newPrev;
        }
        return prev;
      };

      setRealtimeMessages(updateFailed);
      setHistoricalMessages(updateFailed);
    });

    // generationCancelled
    const unsubGenerationCancelled = onGenerationCancelled((data) => {
      if (!isMyConversation(data.conversationId)) return;

      setIsTyping(false);
      setProgressUpdate(null);

      const updateCancelled = (prev: ChatMessage[]) =>
        prev.map((msg) => {
          if (msg.bentoMessageId === data.messageId) {
            return { ...msg, isGenerating: false, generationStatus: "Cancelled" as const };
          }
          return msg;
        });

      setRealtimeMessages(updateCancelled);
      setHistoricalMessages(updateCancelled);
      toast.success("Content generation cancelled successfully");
    });

    // typingIndicator
    const unsubTypingIndicator = onTypingIndicator((data) => {
      if (!isMyConversation(data.conversationId)) return;
      setIsTyping(data.isTyping);
    });

    // progressUpdate
    const unsubProgressUpdate = onProgressUpdate((data) => {
      if (!isMyConversation(data.conversationId)) return;
      setProgressUpdate(data);
    });

    // agentProgress
    const unsubAgentProgress = onAgentProgress((data) => {
      if (!isMyConversation(data.conversationId)) return;

      setIsTyping(false);

      const incomingIsPicker = data.uiAction?.type === "asset_picker" || data.uiAction?.type === "hook_picker";

      setAgentProgress((prev) => {
        const incomingIsPickerInner = incomingIsPicker;

        let steps: AgentProgressStep[] =
          prev?.isActive && prev?.conversationId === data.conversationId ? [...prev.steps] : [];

        // When a new picker step arrives, mark earlier picker steps as stale.
        if (incomingIsPickerInner) {
          steps = steps.map((s) =>
            s.uiAction?.type === "asset_picker" || s.uiAction?.type === "hook_picker" ? { ...s, isStale: true } : s,
          );
        }

        const existingIdx = steps.findIndex((s) => s.stepIndex === data.stepIndex);

        if (existingIdx !== -1) {
          steps[existingIdx] = { ...steps[existingIdx], ...data };
        } else {
          steps.push(data);
        }

        const newProgress: AgentProgressState = {
          conversationId: data.conversationId ?? prev?.conversationId ?? 0,
          steps,
          isActive: true,
          hasError: false,
          startedAt: prev?.isActive && prev?.conversationId === data.conversationId ? prev.startedAt : Date.now(),
        };

        // Update agent steps on the latest assistant message
        setRealtimeMessages((prevMessages) => {
          if (prevMessages.length === 0) return prevMessages;
          const lastIdx = prevMessages.findLastIndex((m) => m.role === "assistant");
          if (lastIdx === -1) return prevMessages;
          const lastMsg = prevMessages[lastIdx];
          if (lastMsg.conversationId && lastMsg.conversationId !== data.conversationId) return prevMessages;
          if (lastMsg.isStreaming || lastMsg.isGenerating) {
            const updated = [...prevMessages];
            updated[lastIdx] = { ...lastMsg, agentSteps: steps };
            return updated;
          }
          return prevMessages;
        });

        return newProgress;
      });
    });

    // agentComplete
    const unsubAgentComplete = onAgentComplete((data) => {
      const eventConvId = data.conversationId ?? agentProgressRef.current?.conversationId;
      if (!isMyConversation(eventConvId)) return;

      const summary = data?.summary;
      let committedSteps: AgentProgressStep[] = [];

      // Read the latest steps from inside the functional updater — the ref can lag
      // because BE fires agentComplete back-to-back with agentProgress before React
      // commits the prior state update.
      setAgentProgress((prev) => {
        const currentSteps = prev?.steps ?? [];
        const finalSteps: AgentProgressStep[] = [...currentSteps];
        if (summary) {
          finalSteps.push({
            stepIndex: finalSteps.length,
            step: "Complete",
            detail: `Completed ${summary.stepsCompleted ?? 0} steps${summary.toolsUsed?.length ? ` using ${summary.toolsUsed.join(", ")}` : ""}`,
          });
        }
        committedSteps = finalSteps;
        return prev ? { ...prev, steps: finalSteps, isActive: false } : null;
      });

      setIsTyping(false);

      setRealtimeMessages((prevMessages) => {
        const lastIdx = prevMessages.findLastIndex((m) => m.role === "assistant");
        if (lastIdx === -1) return prevMessages;
        const lastMsg = prevMessages[lastIdx];
        // Only attach to the active turn's bubble. If the new turn's bubble
        // hasn't been created yet (event-order race), don't clobber the prior
        // turn's agentSteps — markPickersStale on the next user reply will
        // commit the steps to the correct message.
        if (!lastMsg.isStreaming && !lastMsg.isGenerating) return prevMessages;
        const updated = [...prevMessages];
        updated[lastIdx] = { ...lastMsg, agentSteps: committedSteps };
        return updated;
      });
    });

    // agentError
    const unsubAgentError = onAgentError((data) => {
      const eventConvId = data.conversationId ?? agentProgressRef.current?.conversationId;
      if (!isMyConversation(eventConvId)) return;

      setAgentProgress((prev) => (prev ? { ...prev, isActive: false, hasError: true } : null));
      setIsTyping(false);

      if (data.errorType === AgentErrorType.InsufficientCredits) {
        queryClient.invalidateQueries({ queryKey: USER_CREDIT_QUERY_KEY });
        toast.error(data.message, {
          action: { label: "Buy Credits", onClick: () => onInsufficientCredits?.() },
        });
      }

      if (data.message) {
        pendingAgentErrorMessageRef.current = data.message;
      }
    });

    // agentStreamToken
    const unsubAgentStreamToken = onAgentStreamToken((data) => {
      if (!isMyConversation(data.conversationId)) return;

      if (data.isComplete) {
        setRealtimeMessages((prev) => prev.map((msg) => (msg.isStreaming ? { ...msg, isStreaming: false } : msg)));
        streamingTextRef.current = "";
        isStreamingRef.current = false;
        setIsStreaming(false);

        if (!firstAssistantFiredRef.current) {
          firstAssistantFiredRef.current = true;
          onFirstAssistantMessageRef.current?.();
        }
        return;
      }

      if (!data.token) return;

      setIsTyping(false);
      setAgentProgress((prev) => (prev?.isActive ? { ...prev, isActive: false } : prev));

      if (!isStreamingRef.current) {
        // First token - create a new streaming message
        isStreamingRef.current = true;
        streamingTextRef.current = data.token;
        setIsStreaming(true);

        const streamingMessage: ChatMessage = {
          id: `streaming-${Date.now()}`,
          role: "assistant",
          content: data.token,
          timestamp: new Date(),
          isStreaming: true,
          agentSteps: agentProgressRef.current?.steps || [],
          conversationId: data.conversationId || agentProgressRef.current?.conversationId,
        };
        setRealtimeMessages((prev) => [...prev, streamingMessage]);
      } else {
        // Append token to existing streaming message
        streamingTextRef.current += data.token;
        const currentText = streamingTextRef.current;
        setRealtimeMessages((prev) => prev.map((msg) => (msg.isStreaming ? { ...msg, content: currentText } : msg)));
      }
    });

    // generationProgress
    const unsubGenerationProgress = onGenerationProgress((data) => {
      if (!isMyConversation(data.conversationId)) return;

      const updateProgress = (prev: ChatMessage[]) =>
        prev.map((msg) => {
          if (msg.bentoMessageId === data.messageId && msg.isGenerating) {
            return { ...msg, generationStatus: data.status as ChatMessage["generationStatus"] };
          }
          return msg;
        });

      setRealtimeMessages(updateProgress);
      setHistoricalMessages(updateProgress);
    });

    return () => {
      unsubMessageReceived();
      unsubContentReady();
      unsubGenerationFailed();
      unsubGenerationCancelled();
      unsubTypingIndicator();
      unsubProgressUpdate();
      unsubAgentProgress();
      unsubAgentComplete();
      unsubAgentError();
      unsubAgentStreamToken();
      unsubGenerationProgress();
    };
  }, [
    queryClient,
    onInsufficientCredits,
    conversationId,
    isMyConversation,
    onMessageReceived,
    onContentReady,
    onGenerationFailed,
    onGenerationCancelled,
    onTypingIndicator,
    onProgressUpdate,
    onAgentProgress,
    onAgentComplete,
    onAgentError,
    onAgentStreamToken,
    onGenerationProgress,
    notifyGenerationComplete,
  ]);

  // Join conversation on mount, leave on unmount
  useEffect(() => {
    if (!isConnected || !conversationId) return;

    async function initializeConversation() {
      try {
        await joinConversation(conversationId!);
      } catch (error) {
        console.error("Failed to join conversation:", error);
        toast.error("Failed to join conversation");
      }
    }

    initializeConversation();

    return () => {
      if (isConnected) {
        leaveConversation(conversationId!);
      }
    };
  }, [conversationId, isConnected, joinConversation, leaveConversation]);

  // Load historical messages from API
  useEffect(() => {
    if (!conversationId) return;

    let cancelled = false;

    async function loadMessages() {
      try {
        setIsLoadingMessages(true);
        const apiMessages = await AishaConversationAPI.getConversationMessages(conversationId!);
        if (cancelled) return;
        const chatMessages = parseApiMessages(apiMessages);
        setHistoricalMessages(chatMessages);
      } catch (error) {
        console.error("Failed to load messages:", error);
        toast.error("Failed to load conversation history");
      } finally {
        setIsLoadingMessages(false);
      }
    }

    loadMessages();

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  // Merge historical + realtime messages, deduplicate, and sort
  const allMessages = useMemo(() => {
    const historical = historicalMessages.length >= minHistoricalMessages ? historicalMessages : [];
    // Realtime messages take precedence (listed first for dedup to keep their version)
    const combined = [...realtimeMessages, ...historical];
    const deduped = deduplicateMessages(combined);
    return deduped.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }, [historicalMessages, realtimeMessages, minHistoricalMessages]);

  // Transform to UI message format
  const messages = useMemo(() => {
    return transformMessages(allMessages);
  }, [allMessages]);

  // -- Actions --

  const ensureConnection = useCallback(async () => {
    if (!isConnected) {
      try {
        await connect();
      } catch {
        toast.error("Not connected to conversation");
        return false;
      }
    }
    return true;
  }, [isConnected, connect]);

  // Commit any live picker steps onto the prior assistant message (so the card
  // stays inline with the turn it belongs to, in stale state) and clear the live
  // agentProgress state so the next turn starts fresh. Without this, picker
  // cards float at the bottom of the chat across turns and the user's reply
  // ends up sorted above them.
  const markPickersStale = useCallback(() => {
    const prevAgent = agentProgressRef.current;
    if (!prevAgent || prevAgent.steps.length === 0) {
      setAgentProgress(null);
      return;
    }

    const staleSteps = prevAgent.steps.map((s) =>
      s.uiAction?.type === "asset_picker" || s.uiAction?.type === "hook_picker" ? { ...s, isStale: true } : s,
    );

    setRealtimeMessages((prevMessages) => {
      const lastIdx = prevMessages.findLastIndex((m) => m.role === "assistant");
      if (lastIdx === -1) return prevMessages;
      const lastMsg = prevMessages[lastIdx];
      const existing = lastMsg.agentSteps ?? [];
      const merged = [...existing];
      for (const step of staleSteps) {
        const i = merged.findIndex((x) => x.stepIndex === step.stepIndex);
        if (i === -1) merged.push(step);
        else merged[i] = step;
      }
      const updated = [...prevMessages];
      updated[lastIdx] = { ...lastMsg, agentSteps: merged };
      return updated;
    });

    setAgentProgress(null);
  }, []);

  const sendMessage = useCallback(
    async (submittedPrompt: string, mentions?: ChatMention[]) => {
      if (!(await ensureConnection())) return;
      if (!conversationId) return;

      setIsSubmitting(true);
      setPrompt("");
      ensurePermission();

      // Stale-out any picker steps from prior turns now that the user has replied.
      markPickersStale();

      const messagePayload = brandId
        ? buildMessagePayload(submittedPrompt, String(brandId), brandMode, mentions)
        : submittedPrompt;

      // Optimistic user message so it appears immediately
      const optimisticMessage: ChatMessage = {
        id: `${Date.now()}-${Math.random()}`,
        role: "user",
        content: submittedPrompt,
        timestamp: new Date(),
        conversationId: conversationId ?? undefined,
      };
      setRealtimeMessages((prev) => [...prev, optimisticMessage]);

      try {
        await sendMessageViaContext(conversationId, messagePayload);
        setIsTyping(true);
      } catch (error) {
        console.error("Send message error:", error);
        const { isInsufficientCredits } = parseCreditError(error);

        if (isInsufficientCredits) {
          queryClient.invalidateQueries({ queryKey: USER_CREDIT_QUERY_KEY });
          toast.error("Insufficient credits. Please add credits to continue.", {
            action: { label: "Buy Credits", onClick: () => onInsufficientCredits?.() },
          });
        } else {
          toast.error("Failed to send message");
        }
        setPrompt(submittedPrompt);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      ensureConnection,
      conversationId,
      brandId,
      brandMode,
      sendMessageViaContext,
      ensurePermission,
      queryClient,
      onInsufficientCredits,
      markPickersStale,
    ],
  );

  const regenerate = useCallback(
    async (bentoMessageId: number) => {
      if (!(await ensureConnection())) return;
      if (!conversationId) return;

      try {
        await regenerateResponse(conversationId, bentoMessageId);
        toast.info("Regenerating response...");
      } catch (error) {
        console.error("Regenerate error:", error);
        toast.error("Failed to regenerate response");
      }
    },
    [ensureConnection, conversationId, regenerateResponse],
  );

  const cancelGeneration = useCallback(
    async (bentoMessageId: number) => {
      if (!(await ensureConnection())) return;
      if (!conversationId) return;

      try {
        await cancelGenerationViaContext(conversationId, bentoMessageId);
        // Success toast is fired by the onGenerationCancelled event handler
      } catch (error) {
        console.error("Cancel error:", error);
        toast.error("Failed to cancel generation");
      }
    },
    [ensureConnection, conversationId, cancelGenerationViaContext],
  );

  const updateCaption = useCallback(
    (messageId: string, newCaption: string, newMediaUrl?: string) => {
      const updater = (prev: ChatMessage[]) =>
        prev.map((msg) => {
          if (msg.id === messageId) {
            return {
              ...msg,
              generatedContent: msg.generatedContent
                ? { ...msg.generatedContent, generatedContent: newCaption }
                : undefined,
              ...(newMediaUrl && { url: newMediaUrl }),
            };
          }
          return msg;
        });
      setHistoricalMessages(updater);
      setRealtimeMessages(updater);

      // Persist the update to the backend message record
      const allMsgs = [...historicalMessages, ...realtimeMessages];
      const targetMsg = allMsgs.find((msg) => msg.id === messageId);
      if (targetMsg?.bentoMessageId) {
        AishaConversationAPI.updateMessageCaption(targetMsg.bentoMessageId, newCaption, newMediaUrl).catch(() => {
          // AishaAIContent is already updated by the edit modal, so this is best-effort
        });
      }
    },
    [historicalMessages, realtimeMessages],
  );

  const handleFollowupClick = useCallback(
    (query: string) => {
      sendMessage(query);
    },
    [sendMessage],
  );

  const addOptimisticUserMessage = useCallback(
    (content: string, convId?: number) => {
      const optimisticMessage: ChatMessage = {
        id: `${Date.now()}-${Math.random()}`,
        role: "user",
        content,
        timestamp: new Date(),
        conversationId: convId ?? conversationId ?? undefined,
      };
      setRealtimeMessages((prev) => [...prev, optimisticMessage]);
    },
    [conversationId],
  );

  return {
    messages,
    isLoadingMessages,
    isTyping,
    agentProgress,
    isStreaming,
    progressUpdate,
    sendMessage,
    regenerate,
    cancelGeneration,
    updateCaption,
    handleFollowupClick,
    prompt,
    setPrompt,
    isSubmitting,
    setHistoricalMessages,
    addOptimisticUserMessage,
    brandMode,
    setBrandMode,
    markPickersStale,
  };
}
