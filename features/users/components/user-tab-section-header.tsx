"use client";

import { type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface UserTabSectionHeaderProps {
  icon: LucideIcon;
  label: string;
  title: string;
  description: string;
  extra?: ReactNode;
  className?: string;
}

export const UserTabSectionHeader = ({
  icon: Icon,
  label,
  title,
  description,
  extra,
  className,
}: UserTabSectionHeaderProps) => (
  <div className={cn("mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between", className)}>
    <div className="min-w-0">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
        </div>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
    {extra ? <div className="shrink-0">{extra}</div> : null}
  </div>
);
