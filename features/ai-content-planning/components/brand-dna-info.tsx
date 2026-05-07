"use client";

import { Info } from "lucide-react";

interface BrandDNAInfoProps {
  summary: string;
}

export function BrandDNAInfo({ summary }: BrandDNAInfoProps) {
  return (
    <div className="rounded-lg border border-border bg-gradient-to-r from-primary/5 to-primary/10 dark:from-primary/10 dark:to-primary/5 p-4 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-start gap-2">
        <Info aria-hidden="true" className="h-4 w-4 text-primary mt-0.5 shrink-0" />
        <div>
          <p className="text-xs font-semibold text-primary mb-1">Brand DNA</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>
        </div>
      </div>
    </div>
  );
}
