"use client";

import { ChevronLeft, ChevronRight, Eye, Image as ImageIcon, Plus, X } from "lucide-react";
import { useState } from "react";
import { HoverVideo } from "@/components/hover-video";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { GenerationJobType, MediaType } from "@/features/product-workbench/types";
import {
  formatSeconds,
  MAX_VIDEO_DISPLAY_SECONDS,
  MAX_VIDEO_TOTAL_DURATION_SECONDS,
  NO_FACES_HINT,
} from "@/features/product-workbench/utils/video-constraints";
import { cn } from "@/lib/utils";
import type { ReferenceItem } from "../page";

const MAX_IMAGE_REFERENCES = 15;
const MAX_VIDEO_REFERENCES = 9;
const MAX_VIDEO_REFERENCES_COUNT = 3;

interface Props {
  references: ReferenceItem[];
  onRemove: (index: number) => void;
  onMove: (from: number, to: number) => void;
  onAddClick: () => void;
  onTagClick: (tag: string) => void;
  jobType: GenerationJobType;
  error?: string | null;
}

interface ReferenceCardProps {
  reference: ReferenceItem;
  index: number;
  total: number;
  tag: string;
  onRemove: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onTagClick: () => void;
}

function ReferenceCard({
  reference,
  index,
  total,
  tag,
  onRemove,
  onMoveLeft,
  onMoveRight,
  onTagClick,
}: ReferenceCardProps) {
  const isImage = reference.type === MediaType.Image;
  const [isMediaLoaded, setIsMediaLoaded] = useState(false);
  const [isMediaError, setIsMediaError] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  return (
    <>
      <div
        className="w-full h-36 rounded-xl border bg-background flex flex-col overflow-hidden relative group"
        data-testid={`reference-card-${index}`}
      >
        <span className="absolute top-1 left-1 z-10 text-[10px] font-bold bg-primary text-white rounded-full w-4 h-4 flex items-center justify-center leading-none">
          {index + 1}
        </span>

        <button
          type="button"
          onClick={onTagClick}
          className="flex-1 bg-muted/30 overflow-hidden min-h-0 cursor-pointer relative flex items-center justify-center"
          aria-label={`Insert ${tag} into prompt`}
          data-testid={`ref-insert-${index}`}
        >
          {reference.url &&
            !isMediaError &&
            (isImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={reference.url}
                alt=""
                className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-50"
              />
            ) : (
              <video
                src={reference.url}
                muted
                playsInline
                preload="metadata"
                aria-hidden
                className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-50 pointer-events-none"
              />
            ))}

          {reference.url ? (
            isImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={isMediaError ? "/placeholder" : reference.url}
                alt={`Reference ${index + 1}`}
                className={cn(
                  "relative max-w-full max-h-full object-contain transition-opacity",
                  isMediaLoaded ? "opacity-100" : "opacity-0",
                )}
                onLoad={() => setIsMediaLoaded(true)}
                onError={() => setIsMediaError(true)}
              />
            ) : (
              <HoverVideo
                src={`${reference.url}#t=0.1`}
                preload="auto"
                showControls={false}
                className="relative max-w-full max-h-full"
                videoClassName={cn(
                  "max-w-full max-h-full object-contain transition-opacity",
                  isMediaLoaded ? "opacity-100" : "opacity-0",
                )}
                onLoadedData={() => setIsMediaLoaded(true)}
                onError={() => setIsMediaError(true)}
              />
            )
          ) : (
            <ImageIcon className="h-6 w-6 text-muted-foreground" />
          )}
        </button>

        {reference.url && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-1 right-1 z-20 h-6 w-6 bg-background/80 hover:bg-background backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              setShowPreview(true);
            }}
            data-testid={`ref-preview-${index}`}
            aria-label="Preview"
          >
            <Eye className="h-3 w-3" />
          </Button>
        )}

        <div className="px-1 py-0.5 flex-shrink-0 border-t bg-muted/40">
          <p className="text-[10px] text-center text-muted-foreground font-mono truncate">{tag}</p>
        </div>

        <div className="flex items-center justify-between px-0.5 py-0.5 flex-shrink-0 border-t">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-5 w-5"
            onClick={onMoveLeft}
            disabled={index === 0}
            data-testid={`ref-move-left-${index}`}
            aria-label="Move left"
          >
            <ChevronLeft className="h-3 w-3" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-5 w-5"
            onClick={onRemove}
            data-testid={`ref-remove-${index}`}
            aria-label="Remove reference"
          >
            <X className="h-3 w-3 text-destructive" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-5 w-5"
            onClick={onMoveRight}
            disabled={index === total - 1}
            data-testid={`ref-move-right-${index}`}
            aria-label="Move right"
          >
            <ChevronRight className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent hideClose className="w-[90vw] h-[90vh] max-w-none p-0 overflow-hidden bg-black/95 border-none">
          <DialogClose className="absolute top-4 right-4 z-20 cursor-pointer text-white/80 hover:text-white transition-colors">
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </DialogClose>
          {isImage ? (
            <div className="relative w-full h-full flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={reference.url}
                alt=""
                className="absolute inset-0 w-full h-full object-cover blur-3xl scale-110 opacity-50"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={reference.url}
                alt={`Reference ${index + 1} preview`}
                className="relative max-w-full max-h-full object-contain z-10"
                data-testid="reference-preview-image"
              />
            </div>
          ) : (
            <div className="relative w-full h-full flex items-center justify-center">
              <video
                src={reference.url}
                muted
                playsInline
                preload="metadata"
                aria-hidden
                className="absolute inset-0 w-full h-full object-cover blur-3xl scale-110 opacity-50 pointer-events-none"
              />
              <video
                src={reference.url}
                controls
                autoPlay
                muted
                playsInline
                preload="auto"
                className="show-controls relative max-h-[85vh] h-auto w-auto object-contain"
                data-testid="reference-preview-video"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function AddTile({ onClick, disabled }: { onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full h-36 rounded-xl border-2 border-dashed bg-muted/40 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer",
        disabled
          ? "border-border/40 opacity-40 cursor-not-allowed"
          : "border-border hover:border-primary hover:bg-primary/5",
      )}
      data-testid="ref-add-tile"
      aria-label="Add reference"
    >
      <Plus className="h-5 w-5 text-muted-foreground" />
      <span className="text-[10px] text-muted-foreground font-medium">Add</span>
    </button>
  );
}

export function JobReferencesStrip({ references, onRemove, onMove, onAddClick, onTagClick, jobType, error }: Props) {
  const maxTotal = jobType === GenerationJobType.Image ? MAX_IMAGE_REFERENCES : MAX_VIDEO_REFERENCES;
  const atMax = references.length >= maxTotal;

  const videoCount =
    jobType === GenerationJobType.Video ? references.filter((r) => r.type === MediaType.Video).length : 0;
  const videoDurationTotalSec =
    jobType === GenerationJobType.Video
      ? references
          .filter((r) => r.type === MediaType.Video && r.durationSec != null)
          .reduce((sum, r) => sum + (r.durationSec ?? 0), 0)
      : 0;
  const videoOverLimit = videoDurationTotalSec > MAX_VIDEO_TOTAL_DURATION_SECONDS;

  function getTagForRef(references: ReferenceItem[], index: number): string {
    const ref = references[index];
    const typeIndex = references.slice(0, index).filter((r) => r.type === ref.type).length;
    return ref.type === MediaType.Image ? `@image${typeIndex + 1}` : `@video${typeIndex + 1}`;
  }

  return (
    <div className="flex flex-col h-full min-h-0 bg-muted/30">
      <div className="flex flex-col gap-1 px-3 py-1.5 flex-shrink-0 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">References</span>
            <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
              {references.length}/{maxTotal}
            </Badge>
            {jobType === GenerationJobType.Video && (
              <>
                <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                  {videoCount}/{MAX_VIDEO_REFERENCES_COUNT} video
                </Badge>
                {videoCount > 0 && (
                  <Badge
                    variant="secondary"
                    title={`Combined video duration must be ≤ ${formatSeconds(MAX_VIDEO_DISPLAY_SECONDS)}`}
                    className={cn(
                      "h-4 px-1.5 text-[10px] font-mono tabular-nums",
                      videoOverLimit && "bg-destructive/15 text-destructive border-destructive/30",
                    )}
                  >
                    Combined {formatSeconds(videoDurationTotalSec)} / {formatSeconds(MAX_VIDEO_DISPLAY_SECONDS)}
                  </Badge>
                )}
              </>
            )}
          </div>
          {atMax && <span className="text-[10px] text-amber-500 font-medium">Max reached</span>}
        </div>
        {jobType === GenerationJobType.Video && (
          <p className="text-[11px] text-muted-foreground leading-snug">{NO_FACES_HINT}</p>
        )}
        {error && (
          <p
            role="alert"
            data-testid="references-error"
            className="text-[11px] leading-snug text-destructive font-medium"
          >
            {error}
          </p>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {references.map((ref, index) => (
            <ReferenceCard
              key={ref.id}
              reference={ref}
              index={index}
              total={references.length}
              tag={getTagForRef(references, index)}
              onRemove={() => onRemove(index)}
              onMoveLeft={() => onMove(index, index - 1)}
              onMoveRight={() => onMove(index, index + 1)}
              onTagClick={() => onTagClick(getTagForRef(references, index))}
            />
          ))}
          <AddTile onClick={onAddClick} disabled={atMax} />
        </div>
      </div>
    </div>
  );
}
