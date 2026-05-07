"use client";

import { PostCardInteractionsProps } from "../types";
import { cn } from "@/lib/utils";

export function PostCardInteractions({
  children,
  className,
}: PostCardInteractionsProps) {
  if (!children) {
    return null;
  }

  return <div className={cn("px-4", className)}>{children}</div>;
}
