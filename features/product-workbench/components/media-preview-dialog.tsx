"use client";

import { Download, ImageIcon, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";

interface MediaPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string | null | undefined;
  type: "image" | "video";
  filename?: string;
  onUseInPost?: () => void;
}

function handleDownload(url: string, filename?: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename ?? url.split("/").pop() ?? "download";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function MediaPreviewDialog({ open, onOpenChange, url, type, filename, onUseInPost }: MediaPreviewDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/*
       * DialogContent defaults to `display:grid` and `overflow-y:auto`.
       * We need `!flex !flex-col !overflow-hidden` to override those so the
       * flex-1 media area and fixed-height footer both size correctly.
       */}
      <DialogContent
        hideClose
        className="w-[95vw] sm:w-[90vw] h-[85vh] sm:h-[90vh] max-w-none p-0 !overflow-hidden !gap-0 bg-black/95 border-none !flex !flex-col"
      >
        <DialogClose className="absolute top-4 right-4 z-20 cursor-pointer text-white/80 hover:text-white transition-colors">
          <X className="h-5 w-5" />
          <span className="sr-only">Close</span>
        </DialogClose>
        {/* Media area — min-h-0 prevents flex child from ignoring overflow:hidden */}
        <div className="relative min-h-0 flex-1 overflow-hidden flex items-center justify-center">
          {type === "image" && url ? (
            <>
              {/* Blurred background fill — hides letterbox bars */}
              {/* eslint-disable-next-line @next/next/no-img-element -- generation output URLs come from external AI CDNs (e.g. SeeDream) whose domains are unknown at build time */}
              <img
                src={url}
                alt=""
                className="absolute inset-0 w-full h-full object-cover blur-3xl scale-110 opacity-60 pointer-events-none select-none"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- generation output URLs come from external AI CDNs (e.g. SeeDream) whose domains are unknown at build time */}
              <img
                src={url}
                alt="Asset preview"
                className="relative w-auto h-auto max-w-full max-h-full object-contain z-10"
                data-testid="asset-preview-image"
              />
            </>
          ) : type === "video" && url ? (
            <>
              {/* Blurred background fill */}
              <video
                src={url}
                muted
                playsInline
                preload="metadata"
                aria-hidden
                className="absolute inset-0 w-full h-full object-cover blur-3xl scale-110 opacity-60 pointer-events-none"
              />
              <video
                src={url}
                controls
                autoPlay
                muted
                playsInline
                preload="auto"
                className="show-controls relative w-auto h-auto max-w-full max-h-full object-contain z-10"
                data-testid="asset-preview-video"
              />
            </>
          ) : (
            <ImageIcon className="h-16 w-16 text-muted-foreground" />
          )}
        </div>

        {/* Footer */}
        {url && (
          <div className="flex-shrink-0 flex items-center justify-center gap-2 py-3 border-t border-white/10 bg-background">
            <Button
              variant={"outline"}
              size="sm"
              onClick={() => handleDownload(url, filename)}
              data-testid="media-preview-download"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </Button>
            {onUseInPost && (
              <Button
                size="sm"
                className="bg-white/15 hover:bg-white/25 text-white border border-white/20 shadow-none"
                onClick={onUseInPost}
                data-testid="media-preview-use-in-post"
              >
                <Send className="h-3.5 w-3.5" />
                Use in Post
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
