"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSignalRContext } from "@/context/signalr-context";
import { USER_CREDIT_QUERY_KEY } from "@/features/billing/hooks/use-user-credit";
import { AishaConversationAPI } from "@/services/aisha-conversation-api";
import { parseCreditError } from "@/utils/credit-errors";
import { buildMessagePayload } from "../utils/message-payload";
import ContentAssistantPresentation from "./content-assistant-presentation";

export default function ContentAssistantContainer() {
  const router = useRouter();
  const params = useParams();
  const brandId = params.brandId as string;
  const [prompt, setPrompt] = useState("");
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [brandMode, setBrandMode] = useState(true);

  const queryClient = useQueryClient();

  // Use SignalR context (connection already managed by provider)
  const {
    isConnected,
    connect,
    sendMessage: sendMessageViaContext,
    joinConversation,
    onContentReady,
    onGenerationFailed,
    onError,
    onTypingIndicator,
  } = useSignalRContext();

  const [isTyping, setIsTyping] = useState(false);

  // Setup event handlers
  useEffect(() => {
    const unsubContentReady = onContentReady((data) => {
      console.log("✅ Content ready:", data);
      toast.success("Content generated successfully!");
    });

    const unsubGenerationFailed = onGenerationFailed((data) => {
      console.error("❌ Generation failed:", data);
      toast.error(`Generation failed: ${data.error}`);
    });

    const unsubError = onError((error) => {
      console.error("❌ SignalR error:", error);
      toast.error(error.message);
    });

    const unsubTyping = onTypingIndicator((data) => {
      if (conversationId !== null && data.conversationId === conversationId) {
        setIsTyping(data.isTyping);
      }
    });

    return () => {
      unsubContentReady();
      unsubGenerationFailed();
      unsubError();
      unsubTyping();
    };
  }, [onContentReady, onGenerationFailed, onError, onTypingIndicator, conversationId]);

  const handlePromptSubmit = async (submittedPrompt: string) => {
    if (!isConnected) {
      try {
        await connect();
      } catch {
        toast.error("Not connected to AI Assistant");
        return;
      }
    }

    setIsSubmitting(true);
    const messagePayload = buildMessagePayload(submittedPrompt, brandId, brandMode);
    console.log("[ContentAssistant] Sending message:", messagePayload);

    // If no conversation exists, create one first
    if (!conversationId) {
      try {
        const result = await AishaConversationAPI.createConversation(brandId, brandMode);

        if (result.isSuccess && result.id) {
          setConversationId(result.id);
          await joinConversation(result.id);

          // Send the message with userPageTokenId
          console.log("[ContentAssistant] New conversation - sending:", messagePayload);
          await sendMessageViaContext(result.id, messagePayload);

          // Redirect to conversation page
          router.push(`/brands/${brandId}/aisha-ai/${result.id}`);
        } else {
          throw new Error(result.message || "Failed to create conversation");
        }
      } catch (error) {
        console.error("Create conversation error:", error);
        const { isInsufficientCredits } = parseCreditError(error);

        if (isInsufficientCredits) {
          queryClient.invalidateQueries({ queryKey: USER_CREDIT_QUERY_KEY });
          toast.error("Insufficient credits. Please add credits to continue.", {
            action: { label: "Buy Credits", onClick: () => router.push("/billing") },
          });
        } else {
          toast.error("Failed to create conversation");
        }
        setIsSubmitting(false);
      }
      return;
    }

    try {
      console.log("Prompt submitted:", submittedPrompt);
      await sendMessageViaContext(conversationId, messagePayload);
      setPrompt("");
    } catch (error) {
      console.error("Send message error:", error);
      const { isInsufficientCredits } = parseCreditError(error);

      if (isInsufficientCredits) {
        queryClient.invalidateQueries({ queryKey: USER_CREDIT_QUERY_KEY });
        toast.error("Insufficient credits. Please add credits to continue.", {
          action: { label: "Buy Credits", onClick: () => router.push("/billing") },
        });
      } else {
        toast.error("Failed to send message");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickAction = (actionPrompt: string) => {
    setPrompt(actionPrompt);
    handlePromptSubmit(actionPrompt);
  };

  return (
    <ContentAssistantPresentation
      prompt={prompt}
      setPrompt={setPrompt}
      isSubmitting={isSubmitting || isTyping}
      onSubmit={handlePromptSubmit}
      onQuickAction={handleQuickAction}
      brandMode={brandMode}
      setBrandMode={setBrandMode}
    />
  );
}
