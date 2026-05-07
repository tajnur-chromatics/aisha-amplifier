import { Check } from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { AgentStepMetadata } from "@/types/aisha-chat";
import { markdownComponents } from "../../content-assistant/utils/constants";

// Convert snake_case tool name to human-readable label
const formatToolName = (tool: string): string => {
  return tool.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
};

export const thinkingMarkdownStyles =
  "prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-p:my-1 prose-pre:my-1 prose-pre:bg-muted/50 prose-pre:text-[10px] prose-code:text-[10px] prose-code:bg-muted/50 prose-code:px-1 prose-code:rounded prose-ul:my-1 prose-li:my-0.5 text-[11px] text-muted-foreground";

// Render a step that carries AgentStepMetadata (tool call step)
export function ToolCallStep({ meta }: { meta: AgentStepMetadata }) {
  const isCompleted = meta.status?.toLowerCase() === "completed";
  const toolName = meta.tool ? formatToolName(meta.tool) : null;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 flex-wrap">
        {/* Status indicator */}
        {isCompleted ? (
          <span className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
            <Check className="w-2.5 h-2.5 text-emerald-500" strokeWidth={3} />
          </span>
        ) : (
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
        )}

        {/* Tool name badge */}
        {toolName && <span className="text-[12px] font-medium text-foreground">{toolName}</span>}

        {/* Status chip */}
        {meta.status && (
          <span
            className={
              isCompleted
                ? "text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium"
                : "text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium"
            }
          >
            {meta.status}
          </span>
        )}
      </div>

      {/* Summary text */}
      {meta.summary && (
        <div className={cn("pl-6", thinkingMarkdownStyles)}>
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]} components={markdownComponents}>
            {meta.summary.replace(/\r\n/g, "\n\n").replace(/\r/g, "\n\n")}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}
