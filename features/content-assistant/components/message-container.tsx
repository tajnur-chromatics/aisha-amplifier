"use client";

import { Brain, Check, Database, Loader2, Search, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import AishaLogoShort from "@/assets/logos/aisha-logo-short";
import { BRAND } from "@/constants/brand";
import { useAuth } from "@/context/auth/auth-context";
import ThinkingProcess from "@/features/quick-chat/components/thinking-process";
import { cn } from "@/lib/utils";
import type { AgentProgressState, MessageReceivedResponse, ProgressUpdateResponse } from "@/types/aisha-chat";
import { AgentProgressStep, ProgressStage } from "@/types/aisha-chat";
import { Message } from "../types";
import { markdownComponents } from "../utils/constants";
import { AgentProgressCard } from "./agent-progress-card";
import { FacebookPostPreview } from "./facebook-post-preview";
import { GenerationSkeletonCard } from "./generation-skeleton-card";
import InstagramPreview from "./instagram-preview";
import InstagramReelPreview from "./instagram-reel-preview";
import { MessagePickers } from "./pickers/message-pickers";
import { StreamingMessage } from "./streaming-message";

interface MessageContainerProps {
  messages: Message[];
  isTyping?: boolean;
  conversationId?: number;
  agentProgress?: AgentProgressState | null;
  progressUpdate?: ProgressUpdateResponse | null;
  onMessageReceived?: (handler: (response: MessageReceivedResponse) => void) => () => void;
  onCaptionUpdate?: (messageId: string, newCaption: string, newMediaUrl?: string) => void;
  onRegenerate?: (bentoMessageId: number) => void;
  onCancelGeneration?: (bentoMessageId: number) => void;
  onFollowupClick?: (query: string) => void;
}

const PROGRESS_STAGES: Array<{
  key: ProgressStage;
  label: string;
  icon: typeof Database;
}> = [
  {
    key: ProgressStage.LoadingContext,
    label: "Loading Context",
    icon: Database,
  },
  {
    key: ProgressStage.AnalyzingIntent,
    label: "Analyzing Intent",
    icon: Brain,
  },
  { key: ProgressStage.RetrievingData, label: "Retrieving Data", icon: Search },
  {
    key: ProgressStage.PreparingResponse,
    label: "Preparing Response",
    icon: Sparkles,
  },
];

export default function MessageContainer({
  messages,
  isTyping = false,
  conversationId,
  agentProgress,
  progressUpdate,
  onMessageReceived,
  onCaptionUpdate,
  onRegenerate,
  onCancelGeneration,
  onFollowupClick,
}: MessageContainerProps) {
  const { user } = useAuth();
  const [estimatedTime, setEstimatedTime] = useState<string>("");

  // Don't show typing indicator if any message is currently generating content
  const hasGeneratingMessage = messages.some((m) => m.isGenerating);
  const hasStreamingMessage = messages.some((m) => m.isStreaming);
  const lastMessage = messages[messages.length - 1];
  const lastIsUser = lastMessage?.role === "user";
  const agentTurnStarted = !!agentProgress?.isActive;
  // Always show *something* while the user is waiting for the next AI signal:
  // either the explicit isTyping flag, or simply the fact that the last
  // message in the thread is the user's reply with no agent activity yet.
  const showTypingIndicator =
    (isTyping || (lastIsUser && !agentTurnStarted && !hasStreamingMessage)) && !hasGeneratingMessage;

  useEffect(() => {
    if (!onMessageReceived) return;
    const unsub = onMessageReceived((data) => {
      const time = data.generationStatus?.estimatedTime;
      if (time) {
        setEstimatedTime(time);
      }
    });

    return () => unsub();
  }, [onMessageReceived]);

  return (
    <div className="space-y-6">
      {messages.map((message, index) => (
        <motion.div
          key={message.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 350,
            damping: 30,
            delay: index === messages.length - 1 ? 0.05 : 0,
          }}
        >
          {message.role === "user" ? (
            <UserMessage
              content={message.content}
              timestamp={message.timestamp}
              userName={user?.name || "User"}
              profilePictureUrl={user?.profilePictureUrl}
            />
          ) : (
            <AssistantMessage
              messageId={message.id}
              bentoMessageId={message.bentoMessageId}
              content={message.content}
              timestamp={message.timestamp}
              isGenerating={message.isGenerating}
              actionTriggered={message.actionTriggered}
              linkedGenerationType={message.linkedGenerationType}
              generationStatus={message.generationStatus}
              isStreaming={message.isStreaming}
              instagramPreview={message.instagramPreview}
              instagramReelPreview={message.instagramReelPreview}
              facebookPostPreview={message.facebookPostPreview}
              onCaptionUpdate={onCaptionUpdate}
              onRegenerate={onRegenerate}
              onCancelGeneration={onCancelGeneration}
              estimatedTime={estimatedTime}
              aiFollowupQueries={message.aiFollowupQueries}
              userFollowupQueries={message.userFollowupQueries}
              onFollowupClick={onFollowupClick}
              agentSteps={message.agentSteps}
            />
          )}
        </motion.div>
      ))}

      {/* Live pickers for the current agent turn — render only the steps not
          yet committed to the most recent assistant message. Wrapped in the
          same flex/avatar/content-column layout as committed pickers so the
          horizontal position is identical and the card doesn't shift when it
          gets committed on user reply. */}
      {(() => {
        const liveSteps = agentProgress?.steps ?? [];
        if (liveSteps.length === 0) return null;
        const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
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
          <div className="flex justify-start gap-1">
            {/* Avatar-width spacer keeps x-alignment with assistant bubbles. */}
            <div className="w-11 shrink-0" aria-hidden />
            <div className="max-w-[80%] w-full">
              <div className="mb-2 mt-2 px-3 ml-3">
                <MessagePickers steps={orphans} />
              </div>
            </div>
          </div>
        );
      })()}

      {agentProgress?.isActive && (!conversationId || agentProgress.conversationId === conversationId) && (
        <motion.div
          key="agent-progress"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 350,
            damping: 30,
          }}
          className="flex justify-start gap-1"
        >
          {/* Avatar - 44px fixed width */}
          <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 relative mt-0.5">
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
            <AishaLogoShort className="w-6 h-6" />
          </div>

          <div className="max-w-[80%] w-full">
            <p
              className="text-sm font-medium mb-2 px-4 pt-3"
              style={{ fontSize: "14px", fontWeight: 500, lineHeight: "100%" }}
            >
              {BRAND.aiName}
            </p>
            <div className="ml-3">
              <AgentProgressCard agentProgress={agentProgress} />
            </div>
          </div>
        </motion.div>
      )}

      {/* Typing/Progress indicator - hidden when content is generating */}
      <AnimatePresence mode="wait">
        {showTypingIndicator &&
          (progressUpdate ? (
            <ProgressIndicator key="progress" currentStage={progressUpdate.stage} message={progressUpdate.message} />
          ) : (
            <motion.div key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <TypingIndicator />
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  );
}

function UserMessage({
  content,
}: {
  content: string;
  timestamp: string;
  userName: string;
  profilePictureUrl?: string | null;
}) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-primary/10 dark:bg-primary/15 border border-primary/15 dark:border-primary/20 px-4 py-3 shadow-sm prose prose-sm dark:prose-invert max-w-none prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground prose-headings:text-foreground prose-pre:bg-muted prose-pre:text-foreground prose-code:text-foreground prose-pre:overflow-x-auto prose-pre:max-w-full [&_pre]:whitespace-pre-wrap [&_pre]:wrap-break-word [&_code]:whitespace-pre-wrap [&_code]:wrap-break-word">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]} components={markdownComponents}>
          {content
            .split("\n")
            .map((line) => line.trimStart())
            .join("\n")}
        </ReactMarkdown>
      </div>
    </div>
  );
}

function AssistantMessage({
  messageId,
  bentoMessageId,
  content,
  timestamp,
  isGenerating,
  actionTriggered,
  generationStatus,
  linkedGenerationType,
  instagramPreview,
  instagramReelPreview,
  facebookPostPreview,
  isStreaming,
  onCaptionUpdate,
  onRegenerate,
  onCancelGeneration,
  estimatedTime,
  aiFollowupQueries,
  userFollowupQueries,
  onFollowupClick,
  agentSteps,
}: {
  messageId: string;
  bentoMessageId?: number;
  content: string;
  timestamp: string;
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
  onCaptionUpdate?: (messageId: string, newCaption: string, newMediaUrl?: string) => void;
  onRegenerate?: (bentoMessageId: number) => void;
  onCancelGeneration?: (bentoMessageId: number) => void;
  estimatedTime?: string;
  aiFollowupQueries?: string[];
  userFollowupQueries?: string[];
  onFollowupClick?: (query: string) => void;
  agentSteps?: AgentProgressStep[];
}) {
  // Determine whether to show regenerate or cancel button
  const isPending = generationStatus === "Pending" || generationStatus === "Processing";
  const isCancelled = generationStatus === "Cancelled";
  const canRegenerate = !isPending && actionTriggered && bentoMessageId;
  const canCancel = isPending && actionTriggered && bentoMessageId;

  return (
    <div className="flex justify-start gap-1">
      {/* Avatar - 44px fixed width */}
      <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 relative mt-0.5">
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
        <AishaLogoShort className="w-6 h-6" />
      </div>

      {/* Content - Flex-1 */}
      <div className="max-w-[80%] w-full">
        {/* Name label */}
        <p
          className="text-sm font-medium mb-2 px-4 pt-3"
          style={{ fontSize: "14px", fontWeight: 500, lineHeight: "100%" }}
        >
          {BRAND.aiName}
        </p>

        {/* Thinking Steps Collapsible — appears above the bubble so users can
            inspect the agent's reasoning before the answer. */}
        {agentSteps && agentSteps.length > 0 && (
          <div className="mb-2 mt-2 ml-3">
            <ThinkingProcess steps={agentSteps} />
          </div>
        )}

        {/* Message bubble */}
        {isStreaming ? (
          <div className="mt-3 ml-3 w-[100%]">
            <StreamingMessage content={content} />
          </div>
        ) : content ? (
          <div className="w-fit max-w-[560px] rounded-xl rounded-tl-none mt-3 ml-3 bg-card border border-border p-4 prose prose-sm dark:prose-invert prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground prose-headings:text-foreground prose-pre:bg-muted prose-pre:text-foreground prose-code:text-foreground prose-pre:overflow-x-auto prose-pre:max-w-full [&_pre]:whitespace-pre-wrap [&_pre]:wrap-break-word [&_code]:whitespace-pre-wrap [&_code]:wrap-break-word">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]} components={markdownComponents}>
              {content
                .split("\n")
                .map((line) => line.trimStart())
                .join("\n")}
            </ReactMarkdown>
          </div>
        ) : null}

        {/* Pickers render below the bubble so the order is: AI text → card → user reply. */}
        {agentSteps && agentSteps.length > 0 && (
          <div className="mb-2 mt-2 ml-3">
            <MessagePickers steps={agentSteps} />
          </div>
        )}

        {/* Content area with animated transitions */}
        <AnimatePresence mode="wait">
          {/* Skeleton card during generation */}
          {isGenerating && (
            <motion.div
              key="generating-skeleton"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="ml-3"
            >
              <GenerationSkeletonCard
                contentType={linkedGenerationType}
                estimatedTime={estimatedTime}
                bentoMessageId={canCancel ? bentoMessageId : undefined}
                onCancel={canCancel ? onCancelGeneration : undefined}
                isCompleted={generationStatus === "Completed"}
              />
            </motion.div>
          )}

          {/* Cancelled indicator */}
          {!isGenerating && isCancelled && !instagramPreview && !instagramReelPreview && !facebookPostPreview && (
            <motion.div key="cancelled" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <CancelledIndicator />
            </motion.div>
          )}

          {/* Failed generation indicator */}
          {!isGenerating &&
            generationStatus === "Failed" &&
            !instagramPreview &&
            !instagramReelPreview &&
            !facebookPostPreview && (
              <motion.div key="failed" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <FailedGenerationIndicator linkedGenerationType={linkedGenerationType} />
              </motion.div>
            )}

          {/* Instagram Preview */}
          {!isGenerating && instagramPreview && (
            <motion.div
              key="instagram-preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="mt-3 ml-3"
            >
              <InstagramPreview
                imageUrl={instagramPreview.imageUrl}
                caption={instagramPreview.caption}
                customImageGeneratorId={instagramPreview.customPostGeneratorId}
                bentoAIContentId={instagramPreview.bentoAIContentId}
                onCaptionSave={(newCaption, newMediaUrl) => onCaptionUpdate?.(messageId, newCaption, newMediaUrl)}
                onRegenerate={canRegenerate && bentoMessageId ? () => onRegenerate?.(bentoMessageId) : undefined}
                linkedGenerationType={linkedGenerationType}
              />
            </motion.div>
          )}

          {/* Instagram Reel Preview */}
          {!isGenerating && instagramReelPreview && (
            <motion.div
              key="reel-preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="mt-3 ml-3"
            >
              <InstagramReelPreview
                videoUrl={instagramReelPreview.videoUrl}
                thumbnailUrl={instagramReelPreview.thumbnailUrl}
                caption={instagramReelPreview.caption}
                customReelGeneratorId={instagramReelPreview.customPostGeneratorId}
                linkedGenerationType={linkedGenerationType}
                bentoAIContentId={instagramReelPreview.bentoAIContentId}
                onCaptionSave={(newCaption) => onCaptionUpdate?.(messageId, newCaption)}
                onRegenerate={canRegenerate && bentoMessageId ? () => onRegenerate?.(bentoMessageId) : undefined}
              />
            </motion.div>
          )}

          {/* Facebook Post Preview */}
          {!isGenerating && facebookPostPreview && (
            <motion.div
              key="post-preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="mt-3 ml-3"
            >
              <FacebookPostPreview
                content={facebookPostPreview.content}
                customPostGeneratorId={facebookPostPreview.customPostGeneratorId}
                bentoAIContentId={facebookPostPreview.bentoAIContentId}
                onCaptionSave={(newCaption) => onCaptionUpdate?.(messageId, newCaption)}
                onRegenerate={canRegenerate && bentoMessageId ? () => onRegenerate?.(bentoMessageId) : undefined}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Timestamp */}
        <p className="text-xs text-muted-foreground mt-1 hidden">{timestamp}</p>

        {/* Follow-up Queries */}
        {((userFollowupQueries?.length && userFollowupQueries?.length > 0) ||
          (aiFollowupQueries?.length && aiFollowupQueries?.length > 0)) &&
          !isGenerating && (
            <FollowupQueries
              userQueries={userFollowupQueries}
              aiQueries={aiFollowupQueries}
              onQueryClick={onFollowupClick}
            />
          )}
      </div>
    </div>
  );
}

function FollowupQueries({
  userQueries,
  aiQueries,
  onQueryClick,
}: {
  userQueries?: string[];
  aiQueries?: string[];
  onQueryClick?: (query: string) => void;
}) {
  const hasUserQueries = userQueries && userQueries.length > 0;
  const hasAiQueries = aiQueries && aiQueries.length > 0;

  if (!hasUserQueries && !hasAiQueries) return null;

  return (
    <div className="mt-4 space-y-3 px-4">
      {/* AI clarifying questions - displayed as guidance text, not clickable */}
      {hasAiQueries && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            It would be helpful if you could answer any of these:
          </p>
          <ul className="space-y-1.5 text-sm text-foreground/70">
            {aiQueries.map((query, index) => (
              <li key={`ai-${index}-${query}`} className="flex items-start gap-2">
                <span className="text-muted-foreground mt-0.5">•</span>
                <span>{query}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* User-suggested follow-ups (action-oriented) */}
      {hasUserQueries && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{hasAiQueries ? "Or try these:" : "Try these:"}</p>
          <div className="flex flex-wrap gap-2">
            {userQueries.map((query, index) => (
              <button
                type="button"
                key={`user-${index}-${query}`}
                onClick={() => onQueryClick?.(query)}
                className="px-3 py-1.5 text-sm bg-primary/10 hover:bg-primary/20 text-primary rounded-full transition-colors cursor-pointer border border-primary/20"
              >
                {query}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex justify-start gap-1">
      {/* Avatar - 44px fixed width */}
      <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 relative mt-0.5">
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
        <AishaLogoShort className="w-6 h-6" />
      </div>

      {/* Content - Flex-1 */}
      <div className="max-w-[80%]">
        {/* Name label */}
        <p
          className="text-sm font-medium mb-2 px-4 pt-3"
          style={{ fontSize: "14px", fontWeight: 500, lineHeight: "100%" }}
        >
          {BRAND.aiName}
        </p>

        {/* Typing bubble */}
        <div className="ml-3 rounded-2xl rounded-tl-sm px-4 py-3 bg-white dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.06] shadow-sm inline-flex">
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
    </div>
  );
}

function ProgressIndicator({ currentStage, message }: { currentStage: ProgressStage; message: string }) {
  const currentIndex = PROGRESS_STAGES.findIndex((s) => s.key === currentStage);
  // Only show stages up to and including the current one
  const visibleStages = PROGRESS_STAGES.slice(0, currentIndex + 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex justify-start gap-1"
      data-testid="progress-indicator"
    >
      {/* Avatar */}
      <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 relative mt-0.5">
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
        <AishaLogoShort className="w-6 h-6" />
      </div>

      {/* Content */}
      <div className="max-w-[80%]">
        <p
          className="text-sm font-medium mb-2 px-4 pt-3"
          style={{ fontSize: "14px", fontWeight: 500, lineHeight: "100%" }}
        >
          {BRAND.aiName}
        </p>

        {/* Step list — stages revealed progressively */}
        <div className="px-4 py-2 space-y-1">
          <AnimatePresence initial={false}>
            {visibleStages.map((stage, index) => {
              const isActive = index === visibleStages.length - 1;

              return (
                <motion.div
                  key={stage.key}
                  initial={{ opacity: 0, height: 0, x: -8 }}
                  animate={{ opacity: 1, height: "auto", x: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className={cn(
                    "flex items-center gap-2.5 py-1 text-sm transition-colors duration-300",
                    isActive ? "text-foreground" : "text-muted-foreground",
                  )}
                  data-testid={`progress-stage-${stage.key}`}
                >
                  {/* Stage icon */}
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    {isActive ? (
                      <Loader2 className="w-4 h-4 text-primary animate-spin" />
                    ) : (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 20,
                        }}
                      >
                        <Check className="w-4 h-4 text-emerald-500" strokeWidth={2.5} />
                      </motion.div>
                    )}
                  </div>

                  {/* Stage label */}
                  <span className={cn("text-sm", isActive && "font-medium")}>{stage.label}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Current stage message from backend */}
        <motion.p
          key={message}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-muted-foreground px-4 mt-1"
          data-testid="progress-message"
        >
          {message}
        </motion.p>
      </div>
    </motion.div>
  );
}

function CancelledIndicator() {
  return (
    <div className="mt-3 p-4 bg-muted/50 rounded-xl border border-border/50">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
          <X className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">Generation cancelled</p>
          <p className="text-xs text-muted-foreground mt-0.5">The content generation was cancelled.</p>
        </div>
      </div>
    </div>
  );
}

function FailedGenerationIndicator({ linkedGenerationType }: { linkedGenerationType?: string | null }) {
  const contentLabel =
    linkedGenerationType?.toLowerCase() === "image"
      ? "Image"
      : linkedGenerationType?.toLowerCase() === "post"
        ? "Post"
        : ["reel", "video"].includes(linkedGenerationType?.toLowerCase() ?? "")
          ? "Reel"
          : "Content";

  return (
    <div
      className="mt-3 p-4 bg-destructive/5 rounded-xl border border-destructive/20"
      data-testid="failed-generation-indicator"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
          <X className="w-5 h-5 text-destructive" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">No {contentLabel} Available</p>
          <p className="text-xs text-muted-foreground mt-0.5">{contentLabel} generation failed. Please try again.</p>
        </div>
      </div>
    </div>
  );
}
