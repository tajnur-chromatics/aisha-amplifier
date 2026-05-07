"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface WorkbenchJobShellProps {
  header: ReactNode;
  dropZones: ReactNode;
  controls: ReactNode;
  picker: ReactNode;
  uploadDialog?: ReactNode;
  /** lg+ aside collapse toggle. Mobile always renders controls inline below drop-zones. */
  panelOpen: boolean;
}

export function WorkbenchJobShell({
  header,
  dropZones,
  controls,
  picker,
  uploadDialog,
  panelOpen,
}: WorkbenchJobShellProps) {
  return (
    <div className="-m-3 flex flex-col bg-background p-3 lg:overflow-hidden lg:h-[calc(100dvh-4.75rem)]">
      {header}

      <div className="flex flex-col lg:flex-row flex-1 lg:min-h-0 gap-3">
        <main className="flex-1 min-w-0 bg-card rounded-xl lg:overflow-y-auto">{dropZones}</main>

        <aside
          className={cn(
            "bg-card rounded-xl flex w-full",
            panelOpen ? "lg:flex lg:w-[clamp(320px,26vw,440px)] lg:flex-shrink-0 lg:overflow-y-auto" : "lg:hidden",
          )}
        >
          {controls}
        </aside>
      </div>

      {picker}
      {uploadDialog}
    </div>
  );
}
