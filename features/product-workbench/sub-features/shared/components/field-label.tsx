"use client";

import { HelpCircle } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface FieldLabelProps {
  title: string;
  hint?: string;
  help?: React.ReactNode;
  optional?: boolean;
  className?: string;
  htmlFor?: string;
}

export function FieldLabel({ title, hint, help, optional, className, htmlFor }: FieldLabelProps) {
  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-center gap-1.5">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-xs font-bold tracking-widest uppercase text-foreground/80">
            {title}
          </label>
        ) : (
          <p className="text-xs font-bold tracking-widest uppercase text-foreground/80">{title}</p>
        )}
        {help && (
          <Popover>
            <PopoverTrigger
              type="button"
              aria-label={`What does ${title} do?`}
              data-testid={`field-help-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              className="text-muted-foreground/60 hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </PopoverTrigger>
            <PopoverContent side="left" align="start" className="w-72 text-xs leading-relaxed">
              <p className="font-bold tracking-wide uppercase text-[10px] text-muted-foreground mb-1.5">{title}</p>
              <div className="text-foreground/80">{help}</div>
            </PopoverContent>
          </Popover>
        )}
        {optional && (
          <span className="ml-auto text-[10px] font-bold tracking-widest uppercase text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full px-2.5 py-0.5">
            Optional
          </span>
        )}
      </div>
      {hint && <p className="text-[11px] text-muted-foreground/70 leading-snug">{hint}</p>}
    </div>
  );
}
