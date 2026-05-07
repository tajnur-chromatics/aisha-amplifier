import { ReactNode } from "react";

/**
 * Splits caption text and wraps hashtags (#word) in styled React spans.
 */
export function renderHashtags(text: string): ReactNode[] {
  if (!text) return [];

  return text.split(/(#\w+)/g).map((part, index) => {
    if (part.startsWith("#")) {
      return (
        <span key={index} className="text-blue-600 dark:text-blue-400">
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

/**
 * Escapes user text then wraps hashtags in a blue span as raw HTML.
 * Used for dangerouslySetInnerHTML overlays (e.g. editable caption with syntax highlighting).
 */
export function buildHashtagHTML(text: string): string {
  const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  // Only match hashtags preceded by whitespace or at start of string
  return escaped.replace(/(^|[\s])(#\w+)/g, '$1<span class="text-blue-600 dark:text-blue-400">$2</span>') + " ";
}
