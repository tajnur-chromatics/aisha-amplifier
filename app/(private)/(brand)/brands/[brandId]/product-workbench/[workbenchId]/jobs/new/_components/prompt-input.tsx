"use client";

import { HelpCircle } from "lucide-react";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { GenerationJobType, MediaType } from "@/features/product-workbench/types";
import { cn } from "@/lib/utils";
import type { ReferenceItem } from "../page";
import { renderPromptWithHighlights, TEXTAREA_EXTRA_PADDING_RIGHT } from "../utils/prompt-keyword-parser";

export interface PromptInputHandle {
  insertTag: (tag: string) => void;
  focus: () => void;
}

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  jobType: GenerationJobType;
  references: ReferenceItem[];
  placeholder?: string;
  className?: string;
}

function generateTagForReference(references: ReferenceItem[], index: number): string {
  const ref = references[index];
  const typeIndex = references.slice(0, index).filter((r) => r.type === ref.type).length;
  return ref.type === MediaType.Image ? `@image${typeIndex + 1}` : `@video${typeIndex + 1}`;
}

export const PromptInput = forwardRef<PromptInputHandle, PromptInputProps>(function PromptInput(
  { value, onChange, onBlur, error, jobType, references, placeholder, className },
  ref,
) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cursorRef = useRef({ start: 0, end: 0 });

  useImperativeHandle(ref, () => ({
    insertTag: (tag: string) => {
      const { start, end } = cursorRef.current;
      const current = value ?? "";
      const newValue = current.slice(0, start) + tag + current.slice(end);
      onChange(newValue);
      const newPos = start + tag.length;
      cursorRef.current = { start: newPos, end: newPos };
      requestAnimationFrame(() => {
        textareaRef.current?.focus();
        textareaRef.current?.setSelectionRange(newPos, newPos);
      });
    },
    focus: () => {
      textareaRef.current?.focus();
    },
  }));

  function snapshotCursor(el: HTMLTextAreaElement) {
    cursorRef.current = {
      start: el.selectionStart ?? 0,
      end: el.selectionEnd ?? 0,
    };
  }

  function insertTagAtCursor(tag: string) {
    const { start, end } = cursorRef.current;
    const current = value ?? "";
    const newValue = current.slice(0, start) + tag + current.slice(end);
    onChange(newValue);
    const newPos = start + tag.length;
    cursorRef.current = { start: newPos, end: newPos };
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(newPos, newPos);
    });
  }

  const tagChips = references.map((_, i) => generateTagForReference(references, i));

  const defaultPlaceholder =
    jobType === GenerationJobType.Video
      ? "Describe your generation... Use @i1 or @v1 to reference assets. Control motion by typing F@i1 (First Frame) or L@i1 (Last Frame) to set your image anchors."
      : "Describe your generation... Use @i1 or @v1 to reference assets.";

  return (
    <div className={cn("flex flex-col h-full min-h-0", className)}>
      <div className="flex items-center justify-between flex-shrink-0 mb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Prompt</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent
                side="right"
                className="max-w-xs text-xs space-y-1.5 bg-background text-foreground border border-border"
              >
                <p className="font-semibold">Quick Reference Keywords:</p>
                {jobType === GenerationJobType.Image ? (
                  <>
                    <ul className="list-disc pl-4 space-y-0.5">
                      <li>
                        <code className="bg-muted px-1 rounded">@i1</code> →{" "}
                        <code className="bg-muted px-1 rounded">@image1</code>
                      </li>
                      <li>
                        <code className="bg-muted px-1 rounded">@v1</code> →{" "}
                        <code className="bg-muted px-1 rounded">@video1</code>
                      </li>
                    </ul>
                    <p className="text-muted-foreground mt-1">Use reference tags to guide the AI generation.</p>
                  </>
                ) : (
                  <>
                    <ul className="list-disc pl-4 space-y-0.5">
                      <li>
                        <code className="bg-muted px-1 rounded">@i1</code> →{" "}
                        <code className="bg-muted px-1 rounded">@image1</code>
                      </li>
                      <li>
                        <code className="bg-muted px-1 rounded">@v1</code> →{" "}
                        <code className="bg-muted px-1 rounded">@video1</code>
                      </li>
                      <li>
                        <code className="bg-muted px-1 rounded">F@i1</code> → Use image1 as FIRST FRAME
                      </li>
                      <li>
                        <code className="bg-muted px-1 rounded">L@i1</code> → Use image1 as LAST FRAME
                      </li>
                    </ul>
                    <p className="text-muted-foreground mt-1">
                      Use reference tags to guide the AI generation. Only images can be used as frames. Videos as frames
                      will be ignored.
                    </p>
                  </>
                )}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <span className="text-[11px] text-muted-foreground tabular-nums">{(value ?? "").length}/5000</span>
      </div>

      <div className="relative flex-1 min-h-0 rounded-md border border-transparent">
        <div
          aria-hidden
          className="absolute inset-0 text-sm leading-relaxed p-3 whitespace-pre-wrap break-words overflow-hidden pointer-events-none select-none"
        >
          {renderPromptWithHighlights(value ?? "", references)}
        </div>
        <Textarea
          ref={(el) => {
            (textareaRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = el;
          }}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => {
            onBlur();
            snapshotCursor(e.target);
          }}
          onClick={(e) => snapshotCursor(e.target as HTMLTextAreaElement)}
          onKeyUp={(e) => snapshotCursor(e.target as HTMLTextAreaElement)}
          placeholder={placeholder ?? defaultPlaceholder}
          style={{ paddingRight: TEXTAREA_EXTRA_PADDING_RIGHT }}
          className={cn(
            "absolute inset-0 h-full w-full resize-none text-sm leading-relaxed p-3 bg-transparent text-transparent caret-foreground transition-all [&::selection]:bg-primary/30 [&::selection]:text-transparent rounded-md",
            error ? "border border-destructive" : "border border-transparent",
          )}
          data-testid="job-text-prompt"
        />
      </div>

      {error && <p className="text-xs text-destructive flex-shrink-0 mt-2">{error}</p>}

      {tagChips.length > 0 && (
        <div className="flex-shrink-0 border-t mt-2 pt-2.5">
          <div className="flex items-center flex-wrap gap-2">
            <span className="text-[11px] font-semibold text-muted-foreground self-center uppercase tracking-wide">
              Insert:
            </span>
            {tagChips.map((tag, i) => (
              <button
                key={`${tag}-${i}`}
                type="button"
                onClick={() => insertTagAtCursor(tag)}
                className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-mono font-medium transition-colors hover:bg-primary/10 hover:border-primary hover:text-primary cursor-pointer"
                data-testid={`tag-chip-${i}`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});
