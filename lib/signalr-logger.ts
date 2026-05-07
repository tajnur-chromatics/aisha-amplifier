/**
 * Development-only SignalR event logger.
 * Logs all SignalR events grouped by event type in the browser console.
 *
 * Toggle logging at runtime: `window.__SIGNALR_LOG = true/false`
 */

const IS_DEV = process.env.NODE_ENV === "development";

/** Set to `true` to enable SignalR event logging in development */
const SIGNALR_LOG_ENABLED = true;

// Event category mapping for color-coded groups
const EVENT_CATEGORIES: Record<string, { label: string; color: string }> = {
  // Messages
  messageReceived: { label: "Message", color: "#4CAF50" },
  contentReady: { label: "Message", color: "#4CAF50" },

  // Generation lifecycle
  generationFailed: { label: "Generation", color: "#f44336" },
  generationCancelled: { label: "Generation", color: "#FF9800" },
  generationProgress: { label: "Generation", color: "#2196F3" },

  // Typing & progress
  typingIndicator: { label: "UI", color: "#9C27B0" },
  progressUpdate: { label: "UI", color: "#9C27B0" },

  // Agent events
  agentProgress: { label: "Agent", color: "#00BCD4" },
  agentComplete: { label: "Agent", color: "#00BCD4" },
  agentError: { label: "Agent", color: "#f44336" },
  agentStreamToken: { label: "Agent", color: "#00BCD4" },

  // Connection lifecycle
  connectionStateChanged: { label: "Connection", color: "#607D8B" },
  joinedConversation: { label: "Connection", color: "#607D8B" },
  leftConversation: { label: "Connection", color: "#607D8B" },

  // Errors
  error: { label: "Error", color: "#f44336" },
};

function isLoggingEnabled(): boolean {
  if (!IS_DEV) return false;
  if (typeof window !== "undefined" && "__SIGNALR_LOG" in window) {
    return !!(window as Record<string, unknown>).__SIGNALR_LOG;
  }
  return SIGNALR_LOG_ENABLED;
}

export function logSignalREvent(eventName: string, data: unknown): void {
  if (!isLoggingEnabled()) return;

  const category = EVENT_CATEGORIES[eventName] ?? { label: "Unknown", color: "#999" };
  const timestamp = new Date().toLocaleTimeString("en-US", { hour12: false, fractionalSecondDigits: 3 });

  // Skip noisy token streaming - log count instead
  if (eventName === "agentStreamToken") {
    console.log(
      `%c[SignalR] %c${category.label} %c${eventName}`,
      "color: #888",
      `color: ${category.color}; font-weight: bold`,
      "color: #888",
      `@ ${timestamp}`,
    );
    return;
  }

  console.groupCollapsed(
    `%c[SignalR] %c${category.label} %c${eventName} %c@ ${timestamp}`,
    "color: #888",
    `color: ${category.color}; font-weight: bold`,
    "color: inherit",
    "color: #888; font-size: 0.85em",
  );
  console.log("Event:", eventName);
  console.log("Data:", data);
  console.log("Timestamp:", timestamp);
  console.groupEnd();
}
