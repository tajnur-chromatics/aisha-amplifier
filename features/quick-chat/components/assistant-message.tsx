import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { memo } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { useQuickChat } from "@/context/quick-chat-context";
import { FacebookPostPreview } from "@/features/content-assistant/components/facebook-post-preview";
import { GenerationSkeletonCard } from "@/features/content-assistant/components/generation-skeleton-card";
import InstagramPreview from "@/features/content-assistant/components/instagram-preview";
import InstagramReelPreview from "@/features/content-assistant/components/instagram-reel-preview";
import { markdownComponents } from "@/features/content-assistant/utils/constants";
import { cn } from "@/lib/utils";

interface AssistantMessageProps {
  messageId: string;
  bentoMessageId?: number;
  content: string;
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
  onCaptionUpdate?: (messageId: string, newCaption: string, newMediaUrl?: string) => void;
  onRegenerate?: (bentoMessageId: number) => void;
  onCancelGeneration?: (bentoMessageId: number) => void;
  estimatedTime?: string;
  aiFollowupQueries?: string[];
  userFollowupQueries?: string[];
  onFollowupClick?: (query: string) => void;
}

function AssistantMessage({
  messageId,
  bentoMessageId,
  content,
  isGenerating,
  actionTriggered,
  generationStatus,
  linkedGenerationType,
  instagramPreview,
  instagramReelPreview,
  facebookPostPreview,
  onCaptionUpdate,
  onRegenerate,
  onCancelGeneration,
  estimatedTime,
  aiFollowupQueries,
  userFollowupQueries,
  onFollowupClick,
}: AssistantMessageProps) {
  const { isExpanded } = useQuickChat();
  const isPending = generationStatus === "Pending" || generationStatus === "Processing";
  const isCancelled = generationStatus === "Cancelled";
  const canRegenerate = !isPending && actionTriggered && bentoMessageId;
  const canCancel = isPending && actionTriggered && bentoMessageId;

  return (
    <div className="w-full">
      {/* Message bubble */}
      {content && (
        <div className="rounded-2xl rounded-tl-sm bg-white dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.06] p-4 shadow-sm prose prose-sm dark:prose-invert max-w-none prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground prose-headings:text-foreground prose-pre:bg-muted prose-pre:text-foreground prose-code:text-foreground prose-pre:overflow-x-auto prose-pre:max-w-full [&_pre]:whitespace-pre-wrap [&_pre]:wrap-break-word [&_code]:whitespace-pre-wrap [&_code]:wrap-break-word">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]} components={markdownComponents}>
            {content
              .split("\n")
              .map((line) => line.trimStart())
              .join("\n")}
          </ReactMarkdown>
        </div>
      )}

      {/* Content area with animated transitions */}
      <AnimatePresence mode="wait">
        {isGenerating && (
          <motion.div
            key="generating-skeleton"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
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

        {!isGenerating && isCancelled && !instagramPreview && !instagramReelPreview && !facebookPostPreview && (
          <motion.div key="cancelled" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <CancelledIndicator />
          </motion.div>
        )}

        {!isGenerating && instagramPreview && (
          <motion.div
            key="instagram-preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <InstagramPreview
              imageUrl={instagramPreview.imageUrl}
              caption={instagramPreview.caption}
              customImageGeneratorId={instagramPreview.customPostGeneratorId}
              bentoAIContentId={instagramPreview.bentoAIContentId}
              onCaptionSave={(newCaption, newMediaUrl) => onCaptionUpdate?.(messageId, newCaption, newMediaUrl)}
              onRegenerate={canRegenerate && bentoMessageId ? () => onRegenerate?.(bentoMessageId) : undefined}
              linkedGenerationType={linkedGenerationType}
              isMobileHeader={!isExpanded}
            />
          </motion.div>
        )}

        {!isGenerating && instagramReelPreview && (
          <motion.div
            key="reel-preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <InstagramReelPreview
              videoUrl={instagramReelPreview.videoUrl}
              thumbnailUrl={instagramReelPreview.thumbnailUrl}
              caption={instagramReelPreview.caption}
              customReelGeneratorId={instagramReelPreview.customPostGeneratorId}
              linkedGenerationType={linkedGenerationType}
              isMobileHeader={!isExpanded}
              bentoAIContentId={instagramReelPreview.bentoAIContentId}
              onCaptionSave={(newCaption) => onCaptionUpdate?.(messageId, newCaption)}
              onRegenerate={canRegenerate && bentoMessageId ? () => onRegenerate?.(bentoMessageId) : undefined}
            />
          </motion.div>
        )}

        {!isGenerating && facebookPostPreview && (
          <motion.div
            key="post-preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <FacebookPostPreview
              content={facebookPostPreview.content}
              customPostGeneratorId={facebookPostPreview.customPostGeneratorId}
              bentoAIContentId={facebookPostPreview.bentoAIContentId}
              isMobileHeader={!isExpanded}
              onCaptionSave={(newCaption) => onCaptionUpdate?.(messageId, newCaption)}
              onRegenerate={canRegenerate && bentoMessageId ? () => onRegenerate?.(bentoMessageId) : undefined}
            />
          </motion.div>
        )}
      </AnimatePresence>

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
    <div className="mt-3 space-y-3 px-1">
      {hasAiQueries && (
        <div className="space-y-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            It would be helpful if you could answer any of these:
          </p>
          <ul className="space-y-1.5 text-sm text-foreground/70">
            {aiQueries.map((query, index) => (
              <li key={`ai-${index}`} className="flex items-start gap-2">
                <span className="text-muted-foreground mt-0.5">•</span>
                <span>{query}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasUserQueries && (
        <div className="space-y-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            {hasAiQueries ? "Or try these:" : "Try these:"}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {userQueries.map((query, index) => (
              <button
                key={`user-${index}`}
                onClick={() => onQueryClick?.(query)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-full cursor-pointer transition-all duration-200",
                  "bg-primary/[0.06] hover:bg-primary/15 text-primary border border-primary/15 hover:border-primary/30",
                  "hover:shadow-sm",
                )}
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

function CancelledIndicator() {
  return (
    <div className="mt-3 p-4 bg-muted/30 rounded-xl border border-border/30">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-muted/80 flex items-center justify-center">
          <X className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">Generation cancelled</p>
          <p className="text-xs text-muted-foreground mt-0.5">The content generation was cancelled.</p>
        </div>
      </div>
    </div>
  );
}

export default memo(AssistantMessage);
