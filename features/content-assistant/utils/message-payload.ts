import type { ChatMention } from "@/types/reel-wizard";

interface MessagePayload {
  message: string;
  brandId: number;
  brandMode: boolean;
  mentions?: ChatMention[];
}

export function buildMessagePayload(
  message: string,
  brandId: string | number,
  brandMode: boolean = true,
  mentions?: ChatMention[],
): string {
  const payload: MessagePayload = {
    message,
    brandId: typeof brandId === "string" ? parseInt(brandId, 10) : brandId,
    brandMode,
  };
  if (mentions && mentions.length > 0) payload.mentions = mentions;
  return JSON.stringify(payload);
}

/**
 * Extracts display text from a message that may be JSON-wrapped.
 * Handles both { message, brandId } and legacy { prompt, userPageTokenId } shapes.
 */
export function extractDisplayContent(content: string): string {
  try {
    const parsed = JSON.parse(content);
    if (parsed && typeof parsed === "object") {
      if (typeof parsed.message === "string") return parsed.message;
      if (typeof parsed.prompt === "string") return parsed.prompt;
    }
  } catch {
    // Not JSON, return as-is
  }
  return content;
}
