"use client";

import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { markdownComponents } from "../utils/constants";

interface StreamingMessageProps {
  content: string;
  className?: string;
}

export function StreamingMessage({ content, className }: StreamingMessageProps) {
  return (
    <div className={cn("w-full", className)} data-testid="streaming-message">
      <div className="rounded-2xl rounded-tl-sm bg-white dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.06] p-4 shadow-sm prose prose-sm dark:prose-invert max-w-none prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground prose-headings:text-foreground prose-pre:bg-muted prose-pre:text-foreground prose-code:text-foreground prose-pre:overflow-x-auto prose-pre:max-w-full [&_pre]:whitespace-pre-wrap [&_pre]:wrap-break-word [&_code]:whitespace-pre-wrap [&_code]:wrap-break-word">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]} components={markdownComponents}>
          {content
            .split("\n")
            .map((line) => line.trimStart())
            .join("\n")}
        </ReactMarkdown>
        <span className="inline-block w-2 h-4 bg-primary/70 animate-pulse ml-0.5 -mb-0.5 rounded-sm" />
      </div>
    </div>
  );
}
