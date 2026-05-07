import { memo } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { markdownComponents } from "@/features/content-assistant/utils/constants";

interface UserMessageProps {
  content: string;
}

function UserMessage({ content }: UserMessageProps) {
  return (
    <div className="flex justify-end gap-2">
      <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-primary/10 dark:bg-primary/15 border border-primary/15 dark:border-primary/20 px-4 py-3 shadow-sm prose prose-sm dark:prose-invert prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground prose-headings:text-foreground prose-pre:bg-muted prose-pre:text-foreground prose-code:text-foreground prose-pre:overflow-x-auto prose-pre:max-w-full [&_pre]:whitespace-pre-wrap [&_pre]:wrap-break-word [&_code]:whitespace-pre-wrap [&_code]:wrap-break-word">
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

export default memo(UserMessage);
