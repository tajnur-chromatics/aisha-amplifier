"use client";

import { Check, ChevronDown, Copy } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { type ParsedStackTrace, parseDotNetStackTrace } from "@/lib/dotnet-stack-trace-parser";
import { cn } from "@/lib/utils";

interface DotNetStackTraceProps {
  stackTrace: string;
  className?: string;
  defaultExpanded?: boolean;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = null;
      }
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
      aria-label="Copy stack trace"
      data-testid="copy-stack-trace"
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function ExceptionHeader({ parsed }: { parsed: ParsedStackTrace }) {
  if (!parsed.exceptionType) return null;

  return (
    <div className="mb-2">
      <span className="text-red-600 dark:text-red-400 font-bold">{parsed.exceptionType}</span>
      {parsed.message && (
        <>
          <span className="text-muted-foreground mx-1">:</span>
          <span className="text-foreground">{parsed.message}</span>
        </>
      )}
    </div>
  );
}

function StackFrameRow({ frame, index }: { frame: ParsedStackTrace["frames"][number]; index: number }) {
  return (
    <div className="py-1 px-1.5 rounded hover:bg-muted/30 transition-colors" data-testid={`stack-frame-${index}`}>
      <div className="flex flex-wrap items-baseline gap-x-1">
        <span className="text-muted-foreground text-[10px]">at</span>

        {frame.namespaceAndClass && (
          <span className="text-blue-500/70 dark:text-blue-400/70 text-[11px]">{frame.namespaceAndClass}.</span>
        )}

        <span className="text-foreground font-semibold text-[11px]">{frame.methodName}</span>

        {frame.parameters.length > 0 && (
          <span className="text-[11px]">
            (
            {frame.parameters.map((param, pIdx) => (
              <span key={pIdx}>
                {pIdx > 0 && <span className="text-muted-foreground">, </span>}
                <span className="text-muted-foreground">{param.type}</span>
                {param.name && <span className="text-foreground"> {param.name}</span>}
              </span>
            ))}
            )
          </span>
        )}

        {frame.fileName && (
          <>
            <span className="text-muted-foreground text-[10px]">in</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="secondary" className="text-[10px] h-4 px-1 font-mono cursor-help">
                  {frame.fileName}
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-md">
                <p className="font-mono text-xs">{frame.filePath}</p>
              </TooltipContent>
            </Tooltip>
          </>
        )}

        {frame.lineNumber !== null && (
          <Badge variant="outline" className="text-[10px] h-4 px-1 font-mono">
            line {frame.lineNumber}
          </Badge>
        )}
      </div>
    </div>
  );
}

export function DotNetStackTrace({ stackTrace, className, defaultExpanded = false }: DotNetStackTraceProps) {
  const [showRaw, setShowRaw] = useState(false);
  const parsed = useMemo(() => parseDotNetStackTrace(stackTrace), [stackTrace]);

  if (!parsed || parsed.frames.length === 0) {
    return (
      <pre
        className={cn(
          "bg-muted/20 rounded-md border border-muted p-3 font-mono text-xs text-muted-foreground whitespace-pre-wrap break-words",
          className,
        )}
        data-testid="stack-trace"
      >
        {stackTrace}
      </pre>
    );
  }

  return (
    <div
      className={cn("bg-muted/20 rounded-md border border-muted font-mono text-xs", className)}
      data-testid="stack-trace"
    >
      <Collapsible defaultOpen={defaultExpanded}>
        <CollapsibleTrigger asChild>
          <div className="p-3 flex items-start justify-between gap-2 cursor-pointer">
            <div className="flex-1 min-w-0">
              <ExceptionHeader parsed={parsed} />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge variant="outline" className="text-[10px] h-5">
                {parsed.frames.length} frame{parsed.frames.length !== 1 ? "s" : ""}
              </Badge>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowRaw((prev) => !prev);
                }}
                className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label="Toggle between raw and formatted stack trace view"
                data-testid="toggle-raw-stack-trace"
              >
                {showRaw ? "View Formatted" : "View Raw"}
              </button>
              <CopyButton text={stackTrace} />
              <div
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-hidden="true"
                data-testid="toggle-stack-trace"
              >
                <ChevronDown className="h-4 w-4 transition-transform duration-200 [[data-state=open]_&]:rotate-180" />
              </div>
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          {showRaw ? (
            <pre className="px-3 pb-3 text-muted-foreground whitespace-pre-wrap break-words text-[11px]">
              {stackTrace}
            </pre>
          ) : (
            <div className="px-3 pb-3 space-y-0.5">
              {parsed.frames.map((frame, index) => (
                <StackFrameRow key={index} frame={frame} index={index} />
              ))}
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
