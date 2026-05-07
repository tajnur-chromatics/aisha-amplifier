"use client";

import { ReactNode } from "react";

interface RightPaneProps {
  title: string;
  children: ReactNode;
}

export function RightPane({ title, children }: RightPaneProps) {
  return (
    <div className="w-80 border-l bg-background overflow-y-auto flex-shrink-0">
      <div className="p-4">
        <h2 className="font-semibold text-sm mb-4">{title}</h2>
        <div className="space-y-4">{children}</div>
      </div>
    </div>
  );
}
