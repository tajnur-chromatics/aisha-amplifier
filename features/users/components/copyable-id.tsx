"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface CopyableIdProps {
  value: string | number | null | undefined;
  label: string;
  hint?: string;
  display?: "mono" | "text" | "hidden";
  className?: string;
}

export const CopyableId = ({ value, label, hint, display = "mono", className }: CopyableIdProps) => {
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

  if (value === null || value === undefined || value === "") {
    return (
      <span className={cn("text-xs text-muted-foreground", className)} title={`${label} not set`}>
        —
      </span>
    );
  }

  const stringValue = String(value);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(stringValue);
      setCopied(true);
      toast.success(`Copied ${label}`);
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => {
        setCopied(false);
        copyTimeoutRef.current = null;
      }, 1500);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const tooltipText = hint ? `${label} · ${hint}` : label;

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              "group inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors",
              "hover:bg-muted focus-visible:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
              className,
            )}
            data-testid={`copy-${label.toLowerCase().replace(/\s+/g, "-")}`}
          >
            {display !== "hidden" && (
              <span
                className={cn(
                  "truncate",
                  display === "mono" ? "text-xs font-mono text-muted-foreground" : "text-xs text-foreground",
                )}
              >
                {stringValue}
              </span>
            )}
            {copied ? (
              <Check className="h-3 w-3 text-emerald-500 shrink-0" />
            ) : (
              <Copy className="h-3 w-3 text-muted-foreground/60 shrink-0 group-hover:text-foreground transition-colors" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          Click to copy · {tooltipText}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
