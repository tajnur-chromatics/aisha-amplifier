"use client";

import { CSSProperties, ReactNode } from "react";
import { useSidebar } from "@/components/ui/sidebar";

export function SidebarOffsetProvider({ children }: { children: ReactNode }) {
  const { open, isMobile } = useSidebar();
  const offset = isMobile ? "0px" : open ? "16rem" : "3rem";

  return <div style={{ "--fixed-left-offset": offset } as CSSProperties}>{children}</div>;
}
