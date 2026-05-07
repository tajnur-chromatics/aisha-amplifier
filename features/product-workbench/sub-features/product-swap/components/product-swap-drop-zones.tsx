import {
  formatSeconds,
  MAX_VIDEO_DISPLAY_SECONDS,
  MAX_VIDEO_TOTAL_DURATION_SECONDS,
  NO_FACES_HINT,
} from "@/features/product-workbench/utils/video-constraints";
import { cn } from "@/lib/utils";
import { ImageDropSlot, SectionLabel } from "../../shared";
import type { PickerTarget, SlotAsset } from "../../shared/types/workbench-slot.types";
import { VideoDropZone } from "./product-swap-video-drop-zone";

interface ProductSwapDropZonesProps {
  videoSlot: SlotAsset | null;
  videoDurationSec: number | null;
  videoError: string | null;
  imageSlots: (SlotAsset | null)[];
  filledImages: SlotAsset[];
  onClearVideo: () => void;
  onClearImage: (index: number) => void;
  onPickAt: (target: PickerTarget) => void;
}

export function ProductSwapDropZones({
  videoSlot,
  videoDurationSec,
  videoError,
  imageSlots,
  filledImages,
  onClearVideo,
  onClearImage,
  onPickAt,
}: ProductSwapDropZonesProps) {
  const overLimit = videoDurationSec != null && videoDurationSec > MAX_VIDEO_TOTAL_DURATION_SECONDS;

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
        <SectionLabel title="Source Video" hint="The viral UGC you want to remix" />
        <SectionLabel
          title="Your Product"
          hint={
            filledImages.length > 0
              ? `${filledImages.length} of 5 slots filled`
              : "The product that replaces the original"
          }
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
        <div className="space-y-1.5">
          <VideoDropZone
            asset={videoSlot}
            onClear={onClearVideo}
            onTap={() => onPickAt({ kind: "video" })}
            hasError={!!videoError || overLimit}
          />
          <div className="flex items-start justify-between gap-3 px-1 text-[11px] text-muted-foreground/70">
            <span className="leading-snug">{NO_FACES_HINT}</span>
            <span
              className={cn(
                "font-mono font-semibold tabular-nums whitespace-nowrap pt-0.5",
                videoDurationSec == null
                  ? "text-muted-foreground/50"
                  : overLimit
                    ? "text-destructive"
                    : "text-foreground/70",
              )}
            >
              {videoDurationSec != null ? formatSeconds(videoDurationSec) : "--"} /{" "}
              {formatSeconds(MAX_VIDEO_DISPLAY_SECONDS)}
            </span>
          </div>
          {videoError && (
            <p
              role="alert"
              data-testid="video-slot-error"
              className="px-1 text-[11px] leading-snug text-destructive font-medium"
            >
              {videoError}
            </p>
          )}
        </div>
        <ImageDropSlot
          testId="image-slot-0"
          asset={imageSlots[0]}
          variant="main"
          onClear={() => onClearImage(0)}
          onTap={() => onPickAt({ kind: "image", slotIndex: 0 })}
        />
      </div>

      <div className="space-y-2.5">
        <SectionLabel
          title="Additional Images of Your Product"
          hint="More angles help us understand your product better"
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((idx) => (
            <ImageDropSlot
              key={idx}
              testId={`image-slot-${idx}`}
              asset={imageSlots[idx]}
              variant="extra"
              onClear={() => onClearImage(idx)}
              onTap={() => onPickAt({ kind: "image", slotIndex: idx })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
