"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { getSignalRService, SignalRService } from "@/services/signalr-service";
import type {
  AgentCompleteResponse,
  AgentErrorResponse,
  AgentProgressStep,
  AgentStreamTokenResponse,
  ContentReadyResponse,
  ErrorResponse,
  GenerationCancelledResponse,
  GenerationFailedResponse,
  GenerationProgressResponse,
  MessageReceivedResponse,
  ProgressUpdateResponse,
  TypingIndicatorResponse,
} from "@/types/aisha-chat";
import { ConnectionState } from "@/types/aisha-chat";

interface SignalRContextValue {
  // Connection state
  connectionState: ConnectionState;
  isConnected: boolean;

  // User page token (aisha-ai specific)
  userPageTokenId: number | null;
  setUserPageTokenId: (id: number | null) => void;

  // Actions
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  sendMessage: (conversationId: number, message: string) => Promise<void>;
  joinConversation: (conversationId: number) => Promise<void>;
  leaveConversation: (conversationId: number) => Promise<void>;
  regenerateResponse: (conversationId: number, messageId: number) => Promise<void>;
  cancelGeneration: (conversationId: number, messageId: number) => Promise<void>;

  // Service instance
  service: SignalRService;

  // Event subscription helpers
  onMessageReceived: (handler: (response: MessageReceivedResponse) => void) => () => void;
  onContentReady: (handler: (data: ContentReadyResponse) => void) => () => void;
  onGenerationFailed: (handler: (data: GenerationFailedResponse) => void) => () => void;
  onGenerationCancelled: (handler: (data: GenerationCancelledResponse) => void) => () => void;
  onTypingIndicator: (handler: (data: TypingIndicatorResponse) => void) => () => void;
  onProgressUpdate: (handler: (data: ProgressUpdateResponse) => void) => () => void;
  onError: (handler: (error: ErrorResponse) => void) => () => void;
  onAgentProgress: (handler: (data: AgentProgressStep) => void) => () => void;
  onAgentComplete: (handler: (data: AgentCompleteResponse) => void) => () => void;
  onAgentError: (handler: (data: AgentErrorResponse) => void) => () => void;
  onAgentStreamToken: (handler: (data: AgentStreamTokenResponse) => void) => () => void;
  onGenerationProgress: (handler: (data: GenerationProgressResponse) => void) => () => void;
}

const SignalRContext = createContext<SignalRContextValue | null>(null);

export function SignalRProvider({ children }: { children: React.ReactNode }) {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [userPageTokenId, setUserPageTokenId] = useState<number | null>(null);

  const serviceRef = useRef<SignalRService>(getSignalRService());

  const isConnected = connectionState === ConnectionState.CONNECTED;

  // Listen for connection state changes
  useEffect(() => {
    const service = serviceRef.current;

    // Sync initial state from singleton (may already be connected from previous mount)
    setConnectionState(service.getConnectionState());

    const unsub = service.on<ConnectionState>("connectionStateChanged", (state) => {
      setConnectionState(state);
    });
    // Singleton error toast (avoids duplicates when multiple useConversation hooks are mounted)
    const unsubError = service.on<ErrorResponse>("error", (error) => {
      toast.error(error.message);
    });

    return () => {
      unsub();
      unsubError();
    };
  }, []);

  // Auto-connect on mount, schedule disconnect on unmount
  useEffect(() => {
    let mounted = true;

    async function initialize() {
      const maxRetries = 5;
      for (let attempt = 0; attempt < maxRetries; attempt++) {
        if (!mounted) return;
        try {
          await serviceRef.current.connect();
          return;
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : "Connection failed";
          console.error(`SignalRProvider: Connection attempt ${attempt + 1}/${maxRetries} failed:`, errorMessage);

          if (attempt < maxRetries - 1) {
            const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      }

      if (mounted) {
        toast.error("Failed to connect to AI Assistant");
      }
    }

    const service = serviceRef.current;
    initialize();

    return () => {
      mounted = false;
      service.scheduleDisconnect();
    };
  }, []);

  // -- Actions --

  const connect = useCallback(async () => {
    await serviceRef.current.connect();
  }, []);

  const disconnect = useCallback(async () => {
    try {
      await serviceRef.current.disconnect();
    } catch (err) {
      console.error("Disconnect error:", err);
    }
  }, []);

  const sendMessage = useCallback(async (conversationId: number, message: string) => {
    await serviceRef.current.sendMessage(conversationId, message);
  }, []);

  const joinConversation = useCallback(async (conversationId: number) => {
    await serviceRef.current.joinConversation(conversationId);
  }, []);

  const leaveConversation = useCallback(async (conversationId: number) => {
    try {
      await serviceRef.current.leaveConversation(conversationId);
    } catch (err) {
      console.error("Leave conversation error:", err);
    }
  }, []);

  const regenerateResponse = useCallback(async (conversationId: number, messageId: number) => {
    await serviceRef.current.regenerateResponse(conversationId, messageId);
  }, []);

  const cancelGeneration = useCallback(async (conversationId: number, messageId: number): Promise<void> => {
    await serviceRef.current.cancelGeneration(conversationId, messageId);
  }, []);

  // -- Event subscription helpers --

  const onMessageReceived = useCallback((handler: (response: MessageReceivedResponse) => void) => {
    return serviceRef.current.on("messageReceived", handler);
  }, []);

  const onContentReady = useCallback((handler: (data: ContentReadyResponse) => void) => {
    return serviceRef.current.on("contentReady", handler);
  }, []);

  const onGenerationFailed = useCallback((handler: (data: GenerationFailedResponse) => void) => {
    return serviceRef.current.on("generationFailed", handler);
  }, []);

  const onGenerationCancelled = useCallback((handler: (data: GenerationCancelledResponse) => void) => {
    return serviceRef.current.on("generationCancelled", handler);
  }, []);

  const onTypingIndicator = useCallback((handler: (data: TypingIndicatorResponse) => void) => {
    return serviceRef.current.on("typingIndicator", handler);
  }, []);

  const onProgressUpdate = useCallback((handler: (data: ProgressUpdateResponse) => void) => {
    return serviceRef.current.on("progressUpdate", handler);
  }, []);

  const onError = useCallback((handler: (error: ErrorResponse) => void) => {
    return serviceRef.current.on("error", handler);
  }, []);

  const onAgentProgress = useCallback((handler: (data: AgentProgressStep) => void) => {
    return serviceRef.current.on("agentProgress", handler);
  }, []);

  const onAgentComplete = useCallback((handler: (data: AgentCompleteResponse) => void) => {
    return serviceRef.current.on("agentComplete", handler);
  }, []);

  const onAgentError = useCallback((handler: (data: AgentErrorResponse) => void) => {
    return serviceRef.current.on("agentError", handler);
  }, []);

  const onAgentStreamToken = useCallback((handler: (data: AgentStreamTokenResponse) => void) => {
    return serviceRef.current.on("agentStreamToken", handler);
  }, []);

  const onGenerationProgress = useCallback((handler: (data: GenerationProgressResponse) => void) => {
    return serviceRef.current.on("generationProgress", handler);
  }, []);

  const value: SignalRContextValue = useMemo(
    () => ({
      connectionState,
      isConnected,
      userPageTokenId,
      setUserPageTokenId,
      connect,
      disconnect,
      sendMessage,
      joinConversation,
      leaveConversation,
      regenerateResponse,
      cancelGeneration,
      service: serviceRef.current,
      onMessageReceived,
      onContentReady,
      onGenerationFailed,
      onGenerationCancelled,
      onTypingIndicator,
      onProgressUpdate,
      onError,
      onAgentProgress,
      onAgentComplete,
      onAgentError,
      onAgentStreamToken,
      onGenerationProgress,
    }),
    [
      connectionState,
      isConnected,
      userPageTokenId,
      setUserPageTokenId,
      connect,
      disconnect,
      sendMessage,
      joinConversation,
      leaveConversation,
      regenerateResponse,
      cancelGeneration,
      onMessageReceived,
      onContentReady,
      onGenerationFailed,
      onGenerationCancelled,
      onTypingIndicator,
      onProgressUpdate,
      onError,
      onAgentProgress,
      onAgentComplete,
      onAgentError,
      onAgentStreamToken,
      onGenerationProgress,
    ],
  );

  return <SignalRContext.Provider value={value}>{children}</SignalRContext.Provider>;
}

/**
 * Hook to use SignalR context
 */
export function useSignalRContext() {
  const context = useContext(SignalRContext);
  if (!context) {
    throw new Error("useSignalRContext must be used within a SignalRProvider");
  }
  return context;
}
