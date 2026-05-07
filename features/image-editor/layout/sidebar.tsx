"use client";

import { ReactNode } from "react";

interface SidebarProps {
  children: ReactNode;
}

export function Sidebar({ children }: SidebarProps) {
  return (
    <div className="w-20 border-r bg-muted/30 flex flex-col items-center py-4 gap-2 flex-shrink-0">
      {children}
    </div>
  );
}
