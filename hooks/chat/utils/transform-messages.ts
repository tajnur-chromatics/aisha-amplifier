import placeholderPost from "@/assets/placeholders/placeholder-post.jpg";
import type { Message } from "@/features/content-assistant/types";
import { extractDisplayContent } from "@/features/content-assistant/utils/message-payload";
import type { ChatMessage } from "@/types/aisha-chat";

/**
 * Try to parse a string as JSON, returning null on failure.
 */
function parseMessageContent(content: string) {
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

/**
 * Transform ChatMessage[] into UI Message[] with preview cards
 * (Instagram, Reel, Facebook post).
 *
 * Shared by both aisha-ai conversation-container and quick-chat-panel.
 */
export function transformMessages(chatMessages: ChatMessage[]): Message[] {
  return chatMessages.map((msg) => {
    // For user messages, extract prompt from JSON structure if present
    const displayContent = msg.role === "user" ? extractDisplayContent(msg.content) : msg.content;

    const baseMessage: Message = {
      id: msg.id,
      role: (msg.role === "assistant" ? "assistant" : "user") as "user" | "assistant",
      content: displayContent,
      timestamp: msg.timestamp.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      bentoMessageId: msg.bentoMessageId,
      bentoAIContentId: msg.bentoAIContentId,
      isGenerating: msg.isGenerating,
      isStreaming: msg.isStreaming,
      actionTriggered: msg.actionTriggered,
      generationStatus: msg.generationStatus,
      linkedGenerationType: msg.linkedGenerationType,
      aiFollowupQueries: msg.aiFollowupQueries,
      userFollowupQueries: msg.userFollowupQueries,
      agentSteps: msg.agentSteps,
      conversationId: msg.conversationId,
    };

    // Early return for failed generations - skip preview card creation
    // so FailedGenerationIndicator in message-container renders
    if (msg.generationStatus === "Failed") {
      return baseMessage;
    }

    // Check for Facebook post (linkedGenerationType === "Post")
    if (msg.linkedGenerationType === "Post") {
      const postContent = msg.generatedContent?.generatedContent || msg.content;

      return {
        ...baseMessage,
        content: "",
        facebookPostPreview: {
          content: postContent,
          customPostGeneratorId: msg.linkedGenerationId || undefined,
          bentoAIContentId: msg.bentoAIContentId,
        },
      };
    }

    // Check for Instagram post (linkedGenerationType === "Image")
    const isImageType = msg.linkedGenerationType?.toLowerCase() === "image";

    if (isImageType) {
      // Priority 1: Use url/urls from ContentReadyResponse
      const imageUrl = msg.url || (msg.urls && msg.urls[0]);

      if (imageUrl) {
        const caption = msg.content || "";

        return {
          ...baseMessage,
          content: "",
          instagramPreview: {
            imageUrl,
            caption,
            customPostGeneratorId: msg.linkedGenerationId || undefined,
            bentoAIContentId: msg.bentoAIContentId,
          },
        };
      }

      // Priority 2: Try to parse the message as JSON to extract image URL and caption
      const parsedContent = parseMessageContent(msg.content);

      if (parsedContent) {
        // Handle both payload shapes:
        // - ContentReady shape: { mediaUrl, textContent }
        // - Legacy shape: { ImageUrls, Caption }
        const fallbackImageUrl =
          parsedContent.mediaUrl ||
          (Array.isArray(parsedContent.ImageUrls) ? parsedContent.ImageUrls[0] : parsedContent.ImageUrls);
        const fallbackCaption = parsedContent.textContent || parsedContent.Caption;

        if (fallbackImageUrl && fallbackCaption) {
          return {
            ...baseMessage,
            content: "",
            instagramPreview: {
              imageUrl: fallbackImageUrl,
              caption: fallbackCaption,
              customPostGeneratorId: msg.linkedGenerationId || undefined,
              bentoAIContentId: msg.bentoAIContentId,
            },
          };
        }
      }

      // Priority 3: Fallback to generatedContent if other methods fail
      if (msg.generatedContent) {
        return {
          ...baseMessage,
          content: "",
          instagramPreview: {
            imageUrl: placeholderPost.src,
            caption: msg.generatedContent.generatedContent || "",
            customPostGeneratorId: msg.linkedGenerationId || undefined,
            bentoAIContentId: msg.bentoAIContentId,
          },
        };
      }
    }

    // Check for Instagram Reel (linkedGenerationType === "reel" or "video")
    if (["reel", "video"].includes(msg.linkedGenerationType?.toLowerCase() ?? "")) {
      // Priority 1: Try to parse message content as JSON (for API reload response)
      const parsedContent = parseMessageContent(msg.content);

      const parsedVideoUrl = parsedContent?.VideoUrl || parsedContent?.mediaUrl;
      if (parsedContent && parsedVideoUrl) {
        return {
          ...baseMessage,
          content: "",
          instagramReelPreview: {
            videoUrl: parsedVideoUrl,
            thumbnailUrl: parsedContent.ThumbnailUrl || undefined,
            caption: parsedContent.Caption || parsedContent.textContent || "",
            customPostGeneratorId: msg.linkedGenerationId || undefined,
            bentoAIContentId: msg.bentoAIContentId,
          },
        };
      }

      // Priority 2: Use url/urls from ContentReadyResponse (for WebSocket response)
      const videoUrl = msg.url || (msg.urls && msg.urls[0]);
      const thumbnailUrl = msg.thumbnailUrl;

      if (videoUrl) {
        const caption =
          (typeof msg.generatedContent === "object" &&
          msg.generatedContent &&
          "generatedContent" in msg.generatedContent
            ? msg.generatedContent.generatedContent
            : msg.content) || "";

        return {
          ...baseMessage,
          content: "",
          instagramReelPreview: {
            videoUrl,
            thumbnailUrl,
            caption: typeof caption === "string" ? caption : "",
            customPostGeneratorId: msg.linkedGenerationId || undefined,
            bentoAIContentId: msg.bentoAIContentId,
          },
        };
      }
    }

    // Fallback: treat remaining content with generatedContent as text post
    if (msg.generatedContent) {
      const postContent = msg.generatedContent.generatedContent || msg.content;
      return {
        ...baseMessage,
        content: "",
        facebookPostPreview: {
          content: postContent,
          customPostGeneratorId: msg.linkedGenerationId || undefined,
          bentoAIContentId: msg.bentoAIContentId,
        },
      };
    }

    return baseMessage;
  });
}
