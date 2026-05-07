import type { AishaMessage, ChatMessage } from "@/types/aisha-chat";
import { contentTypeToString, parseMessageMetadata } from "@/types/aisha-chat";
import { wizardStepToAgentSteps } from "./wizard-metadata";

/**
 * Convert API AishaMessage[] to ChatMessage[] for UI rendering.
 * Handles JSON-wrapped content messages, timezone normalization, and field mapping.
 */
export function parseApiMessages(apiMessages: AishaMessage[]): ChatMessage[] {
  const result: ChatMessage[] = apiMessages.map((msg) => {
    // Ensure createdAt has timezone indicator (Z for UTC)
    const createdAtWithTZ = msg.createdAt.endsWith("Z") ? msg.createdAt : `${msg.createdAt}Z`;

    // For create_content assistant messages, the message field may be a JSON string
    // containing {bentoAIContentId, contentType, textContent, mediaUrl, postSentiment, engagementScore}
    let parsedContentMessage: {
      bentoAIContentId?: number;
      contentType?: number;
      textContent?: string;
      mediaUrl?: string;
      postSentiment?: string;
      engagementScore?: number;
    } | null = null;

    if (msg.role === "assistant") {
      try {
        const parsed = JSON.parse(msg.message);
        if (
          parsed &&
          typeof parsed === "object" &&
          (typeof parsed.bentoAIContentId === "number" ||
            typeof parsed.mediaUrl === "string" ||
            typeof parsed.textContent === "string")
        ) {
          parsedContentMessage = {
            bentoAIContentId: parsed.bentoAIContentId,
            contentType: typeof parsed.contentType === "number" ? parsed.contentType : undefined,
            textContent: typeof parsed.textContent === "string" ? parsed.textContent : undefined,
            mediaUrl: typeof parsed.mediaUrl === "string" ? parsed.mediaUrl : undefined,
            postSentiment: typeof parsed.postSentiment === "string" ? parsed.postSentiment : undefined,
            engagementScore: typeof parsed.engagementScore === "number" ? parsed.engagementScore : undefined,
          };
        }
      } catch {
        // Not JSON, use message as-is
      }
    }

    const wizardMetadata = parseMessageMetadata(msg.metadataJson);
    const replayedAgentSteps =
      wizardMetadata?.type === "wizard_step" ? wizardStepToAgentSteps(wizardMetadata) : undefined;

    return {
      id: `api-${msg.mustardMessageId}`,
      role: msg.role,
      content: parsedContentMessage?.textContent || msg.message,
      timestamp: new Date(createdAtWithTZ),
      wizardMetadata: wizardMetadata ?? undefined,
      agentSteps: replayedAgentSteps,
      isGenerating: msg.generationStatus === "Pending" || msg.generationStatus === "InProgress",
      linkedGenerationType:
        msg.linkedGenerationType ||
        (parsedContentMessage ? contentTypeToString(parsedContentMessage.contentType) : undefined) ||
        null,
      linkedGenerationId: msg.linkedGenerationId,
      bentoAIContentId: parsedContentMessage?.bentoAIContentId,
      bentoMessageId: msg.mustardMessageId,
      actionTriggered: msg.actionTriggered,
      generationStatus:
        msg.generationStatus === "InProgress"
          ? "Processing"
          : (msg.generationStatus as "Pending" | "Completed" | "Failed" | "Cancelled" | null),
      url: parsedContentMessage?.mediaUrl || undefined,
      generatedContent: parsedContentMessage
        ? { generatedContent: parsedContentMessage.textContent || "" }
        : msg.generatedContent
          ? {
              generatedContent: msg.generatedContent.generatedContent || "",
              topic: msg.generatedContent.topic,
              tone: msg.generatedContent.tone,
              wordCount: msg.generatedContent.wordCount,
            }
          : undefined,
    };
  });

  // A picker is only "stale" once the user has actually replied to it.
  // The wizard_step helper marks every replayed picker stale by default;
  // here we walk forward to (a) un-stale the most-recent active picker,
  // (b) propagate the user's selection when one followed.
  //
  // Real conversations don't strictly alternate (consecutive user-user or
  // assistant-assistant messages happen). Forward-scan handles all cases:
  //  - assistant-picker → user        → stale + preselect from user
  //  - assistant-picker → user → user → stale + preselect from FIRST user
  //  - assistant-picker → assistant   → keep walking (text-only assistant)
  //  - assistant-picker → assistant-picker → older one is superseded, keep stale
  //  - assistant-picker → (eof)       → active, un-stale
  for (let i = 0; i < result.length; i++) {
    const assistantMsg = result[i];
    if (assistantMsg.role !== "assistant") continue;
    const step = assistantMsg.agentSteps?.[0];
    if (!step) continue;

    let firstUserReply: ChatMessage | undefined;
    let supersededByLaterPicker = false;
    for (let j = i + 1; j < result.length; j++) {
      const next = result[j];
      if (next.role === "user") {
        firstUserReply = next;
        break;
      }
      // Another assistant message with a picker means a fresher prompt is
      // waiting on the user — keep the older picker stale.
      if (next.role === "assistant" && next.agentSteps?.[0]) {
        supersededByLaterPicker = true;
        break;
      }
      // assistant without a picker (text reply) — keep walking past it.
    }

    if (supersededByLaterPicker) continue;

    if (!firstUserReply) {
      // Active picker awaiting input — keep interactive. Guard: if the
      // assistant message is still streaming, leave it stale so the user
      // can't act on a half-rendered payload.
      if (!assistantMsg.isGenerating) step.isStale = false;
      continue;
    }

    // wizard_input metadata: structured selection (asset/clip/avatar/audio/hook)
    if (firstUserReply.wizardMetadata?.type === "wizard_input") {
      const selection = firstUserReply.wizardMetadata.selections[0];
      if (!selection) continue;
      step.preselected = selection.kind === "hook" ? { text: selection.label } : { id: selection.id };
      continue;
    }

    // Fallback for hook picker: user's plain-text reply is the hook itself.
    const isHookPicker = step.uiAction?.type === "hook_picker";
    if (isHookPicker && firstUserReply.content) {
      step.preselected = { text: firstUserReply.content };
    }
  }

  return result;
}
