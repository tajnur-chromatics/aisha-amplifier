"use client";

import { ReactNode } from "react";
import { Topbar } from "./topbar";
import { Sidebar } from "./sidebar";
import { RightPane } from "./right-pane";

interface EditorLayoutProps {
  // Topbar props
  topbar: {
    onBack: () => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    onDelete: () => void;
    canDelete: boolean;
    zoom: number;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onSave: () => void;
    onExport: () => void;
  };

  // Sidebar content
  sidebar: ReactNode;

  // Canvas content
  canvas: ReactNode;

  // Right pane props
  rightPane: {
    title: string;
    children: ReactNode;
  };
}

export function EditorLayout({
  topbar,
  sidebar,
  canvas,
  rightPane,
}: EditorLayoutProps) {
  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Top Header */}
      <Topbar {...topbar} />

      {/* Main Layout: 3 Columns */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Left Sidebar - Tools */}
        <Sidebar>{sidebar}</Sidebar>

        {/* Center - Canvas Area */}
        <div className="flex-1 bg-muted/20 overflow-auto min-w-0">{canvas}</div>

        {/* Right Sidebar - Properties */}
        <RightPane title={rightPane.title}>{rightPane.children}</RightPane>
      </div>
    </div>
  );
}
