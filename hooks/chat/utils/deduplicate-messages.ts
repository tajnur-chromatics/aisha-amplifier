import type { ChatMessage } from "@/types/aisha-chat";

/**
 * Simple string hash for deduplication keys.
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return hash;
}

/**
 * Deduplicate ChatMessage[] using three strategies:
 * 1. By bentoMessageId + role (backend may reuse same ID for different roles)
 * 2. By content hash within a 5-second time window (for messages without IDs)
 * 3. By assistant content signature (catches backend duplicates with different IDs)
 */
export function deduplicateMessages(messages: ChatMessage[]): ChatMessage[] {
  // Strategy 1 & 2
  const seenByAishaIdAndRole = new Map<string, ChatMessage>();
  const seenByHash = new Set<string>();
  const uniqueMessages: ChatMessage[] = [];

  for (const msg of messages) {
    if (msg.bentoMessageId && msg.bentoMessageId > 0) {
      const key = `${msg.bentoMessageId}-${msg.role}`;
      if (seenByAishaIdAndRole.has(key)) {
        continue;
      }
      seenByAishaIdAndRole.set(key, msg);
      uniqueMessages.push(msg);
    } else {
      const roundedTime = Math.floor(msg.timestamp.getTime() / 5000) * 5000;
      const contentHash = hashString(msg.content || "");
      const hash = `${msg.role}-${contentHash}-${roundedTime}`;

      if (seenByHash.has(hash)) {
        continue;
      }
      seenByHash.add(hash);
      uniqueMessages.push(msg);
    }
  }

  // Strategy 3: Dedupe assistant messages by content signature
  const finalMessages: ChatMessage[] = [];
  const seenAssistantContent = new Set<string>();

  for (const msg of uniqueMessages) {
    if (msg.role === "assistant") {
      // Don't deduplicate active generating messages - they may share empty content
      if (msg.isGenerating) {
        finalMessages.push(msg);
        continue;
      }

      const timeWindow = Math.floor(msg.timestamp.getTime() / 60000) * 60000; // 1 min window
      const mediaUrl = msg.url || msg.urls?.[0] || "none";
      const shortContent = (msg.content || "").substring(0, 200);
      const contentSig = `${shortContent}-${msg.linkedGenerationId || "none"}-${msg.bentoAIContentId || "none"}-${mediaUrl}-${timeWindow}`;

      if (seenAssistantContent.has(contentSig)) {
        continue;
      }
      seenAssistantContent.add(contentSig);
    }
    finalMessages.push(msg);
  }

  return finalMessages;
}
