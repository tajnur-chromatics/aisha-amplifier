"use client";

import { motion } from "motion/react";
import { memo, useCallback, useEffect, useRef } from "react";
import AishaLogoShort from "@/assets/logos/aisha-logo-short";
import { BRAND } from "@/constants/brand";
import type { Message } from "@/features/content-assistant/types";
import { cn } from "@/lib/utils";
import { AuthUser } from "@/types/auth";
import type { AgentProgressState } from "@/types/aisha-chat";
import { AgentProgressCard } from "../../content-assistant/components/agent-progress-card";
import { MessagePickers } from "../../content-assistant/components/pickers/message-pickers";
import { StreamingMessage } from "../../content-assistant/components/streaming-message";
import { QUICK_INSTRUCTIONS } from "../utils/quick-chat.constants";
import AssistantMessage from "./assistant-message";
import ThinkingProcess from "./thinking-process";
import UserMessage from "./user-message";

interface MessagesProps {
  isTyping: boolean;
  isLoadingMessages: boolean;
  allMessages: Message[];
  user: AuthUser | null;
  activeConversationId: number | null;
  onCaptionUpdate: (messageId: string, newCaption: string, newMediaUrl?: string) => void;
  onRegenerate: (messageId: number) => void;
  onCancelGeneration: (messageId: number) => void;
  onFollowupClick: (query: string) => void;
  agentProgress?: AgentProgressState | null;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.15 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 24 },
  },
};

function Messages({
  isTyping,
  isLoadingMessages,
  allMessages,
  user,
  activeConversationId,
  onCaptionUpdate,
  onRegenerate,
  onCancelGeneration,
  onFollowupClick,
  agentProgress,
}: MessagesProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Smooth scroll to bottom whenever messages change or isTyping changes
  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [allMessages, isTyping, scrollToBottom]);

  return (
    <div className="flex-1 min-h-0">
      <div ref={scrollRef} className="h-full px-3 py-3 overflow-x-hidden overflow-y-auto scroll-smooth">
        {isLoadingMessages ? (
          <LoadingState />
        ) : allMessages.length === 0 ? (
          <EmptyState userName={user?.name} onFollowupClick={onFollowupClick} />
        ) : (
          <div className="space-y-4">
            {allMessages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 30,
                  delay: index === allMessages.length - 1 ? 0.05 : 0,
                }}
              >
                {message.role === "user" ? (
                  <UserMessage content={message.content} />
                ) : (
                  <div className="flex justify-start gap-2 w-full max-w-[95%]">
                    {/* AI Avatar */}
                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 relative mt-0.5">
                      <span
                        className="absolute inset-0 rounded-full"
                        style={{
                          padding: "1px",
                          background: "linear-gradient(135deg, #1877F2 0%, #FF004F 50%, #FF33D6 100%)",
                          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                          WebkitMaskComposite: "xor",
                          maskComposite: "exclude",
                        }}
                      />
                      <AishaLogoShort className="w-4 h-4" />
                    </div>

                    {/* Message content block */}
                    <div className="min-w-0 flex-1">
                      {/* Name label */}
                      <p className="text-[12px] font-medium text-muted-foreground/80 mb-1 ml-1">{BRAND.aiName}</p>

                      <div className="flex flex-col gap-1.5">
                        {message.agentSteps && message.agentSteps.length > 0 && (
                          <div className="w-full">
                            <ThinkingProcess steps={message.agentSteps} />
                          </div>
                        )}
                        {message.isStreaming ? (
                          <div className="w-full">
                            <StreamingMessage content={message.content} />
                          </div>
                        ) : (
                          <div className="w-full">
                            <AssistantMessage
                              messageId={message.id}
                              bentoMessageId={message.bentoMessageId}
                              content={message.content}
                              isGenerating={message.isGenerating}
                              actionTriggered={message.actionTriggered}
                              linkedGenerationType={message.linkedGenerationType}
                              generationStatus={message.generationStatus}
                              instagramPreview={message.instagramPreview}
                              instagramReelPreview={message.instagramReelPreview}
                              facebookPostPreview={message.facebookPostPreview}
                              onCaptionUpdate={onCaptionUpdate}
                              onRegenerate={onRegenerate}
                              onCancelGeneration={onCancelGeneration}
                              aiFollowupQueries={message.aiFollowupQueries}
                              userFollowupQueries={message.userFollowupQueries}
                              onFollowupClick={onFollowupClick}
                            />
                          </div>
                        )}
                        {/* Pickers render below the bubble so the order is: AI text → card → user reply. */}
                        {message.agentSteps && message.agentSteps.length > 0 && (
                          <MessagePickers steps={message.agentSteps} />
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}

            {/* Live pickers for the current agent turn — render only the steps
                not yet committed to the most recent assistant message, wrapped
                in the same avatar-gutter + content-column layout as committed
                pickers so the card stays at the same x-position when it gets
                committed on user reply. */}
            {(() => {
              const liveSteps = agentProgress?.steps ?? [];
              if (liveSteps.length === 0) return null;
              const lastAssistant = [...allMessages].reverse().find((m) => m.role === "assistant");
              const claimedKeys = new Set(
                lastAssistant?.agentSteps?.map(
                  (s) =>
                    `${s.stepIndex}|${s.uiAction?.type ?? ""}|${s.uiAction?.picker_type ?? s.uiAction?.pickerType ?? ""}`,
                ) ?? [],
              );
              const orphans = liveSteps.filter((s) => {
                const key = `${s.stepIndex}|${s.uiAction?.type ?? ""}|${s.uiAction?.picker_type ?? s.uiAction?.pickerType ?? ""}`;
                return !claimedKeys.has(key);
              });
              if (orphans.length === 0) return null;
              return (
                <div className="flex justify-start gap-2 w-full max-w-[95%]">
                  <div className="w-8 shrink-0" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <MessagePickers steps={orphans} />
                  </div>
                </div>
              );
            })()}

            {agentProgress?.isActive && agentProgress.conversationId === activeConversationId && (
              <motion.div
                key="agent-progress"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 30,
                }}
                className="flex justify-start gap-2 w-full max-w-[95%]"
              >
                {/* AI Avatar */}
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 relative mt-0.5">
                  <span
                    className="absolute inset-0 rounded-full"
                    style={{
                      padding: "1px",
                      background: "linear-gradient(135deg, #1877F2 0%, #FF004F 50%, #FF33D6 100%)",
                      WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                      WebkitMaskComposite: "xor",
                      maskComposite: "exclude",
                    }}
                  />
                  <AishaLogoShort className="w-4 h-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-medium text-muted-foreground/80 mb-1 ml-1">{BRAND.aiName}</p>
                  <div className="w-full">
                    <AgentProgressCard agentProgress={agentProgress} />
                  </div>
                </div>
              </motion.div>
            )}

            {(() => {
              const last = allMessages[allMessages.length - 1];
              const lastIsUser = last?.role === "user";
              const hasStreaming = allMessages.some((m) => m.isStreaming);
              const hasGenerating = allMessages.some((m) => m.isGenerating);
              const agentActive = !!agentProgress?.isActive;
              const show =
                (isTyping || (lastIsUser && !agentActive && !hasStreaming)) && !hasGenerating && !agentActive;
              return show ? <TypingIndicator /> : null;
            })()}

            <div ref={bottomRef} className="h-32 shrink-0" />
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ userName, onFollowupClick }: { userName?: string; onFollowupClick: (query: string) => void }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-4">
      {/* Animated AI Avatar */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.05 }}
        className="relative mb-5"
      >
        <div className="w-16 h-16 rounded-full flex items-center justify-center relative">
          <span
            className="absolute inset-0 rounded-full animate-spin"
            style={{
              padding: "2px",
              background: "conic-gradient(from 0deg, #1877F2, #FF004F, #FF33D6, #1877F2)",
              WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              animationDuration: "4s",
            }}
          />
          <AishaLogoShort className="w-9 h-9" />
        </div>
      </motion.div>

      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4 }}
      >
        <h3 className="text-lg font-semibold text-foreground mb-1">
          {userName ? `Hi ${userName.split(" ")[0]}!` : "Hi there!"}
        </h3>
        <p className="text-sm text-muted-foreground mb-6 max-w-[280px]">
          Ask {BRAND.aiName} anything about your social content.
        </p>
      </motion.div>

      {/* Suggestion cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-2 w-full max-w-sm"
      >
        {QUICK_INSTRUCTIONS.map((instruction, index) => (
          <motion.button
            key={index}
            variants={cardVariants}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onFollowupClick(instruction.prompt)}
            className="flex items-center gap-3 text-left px-4 py-3.5 text-sm bg-white dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] hover:border-primary/30 hover:shadow-[0_2px_12px_-4px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_2px_12px_-4px_rgba(0,0,0,0.3)] rounded-xl transition-all duration-200 cursor-pointer group"
            data-testid={`quick-chat-suggestion-${index}`}
          >
            <div className="w-8 h-8 rounded-lg bg-primary/8 dark:bg-primary/15 flex items-center justify-center shrink-0 group-hover:bg-primary/15 dark:group-hover:bg-primary/25 transition-colors duration-200">
              {instruction.icon}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-foreground font-medium group-hover:text-primary transition-colors duration-200">
                {instruction.label}
              </span>
              {instruction.description && (
                <span className="text-xs text-muted-foreground/70 truncate">{instruction.description}</span>
              )}
            </div>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-2">
      {/* AI Avatar */}
      <div className="relative w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5">
        <span
          className="absolute inset-0 rounded-full"
          style={{
            padding: "1px",
            background: "linear-gradient(135deg, #1877F2 0%, #FF004F 50%, #FF33D6 100%)",
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />
        <AishaLogoShort className="w-4 h-4" />
      </div>

      {/* Typing animation */}
      <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-white dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.06] shadow-sm">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                "w-[6px] h-[6px] rounded-full bg-primary/50",
                i === 0 && "animate-bounce [animation-delay:-0.32s]",
                i === 1 && "animate-bounce [animation-delay:-0.16s]",
                i === 2 && "animate-bounce",
              )}
              style={{ animationDuration: "0.8s" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3">
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-primary/40"
            animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Loading messages</p>
    </div>
  );
}

export default memo(Messages);
