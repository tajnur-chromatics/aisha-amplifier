"use client";

import { ArrowRight } from "lucide-react";
import { SectionLabel } from "../../shared";
import type { PickerTarget, SlotAsset } from "../../shared/types/workbench-slot.types";
import { SceneFlowKeyframeSlot } from "./scene-flow-keyframe-slot";

interface SceneFlowKeyframeZonesProps {
  keyframes: (SlotAsset | null)[];
  filledKeyframes: SlotAsset[];
  onClearKeyframe: (index: number) => void;
  onPickAt: (target: PickerTarget) => void;
  onMoveKeyframe: (from: number, to: number) => void;
}

export function SceneFlowKeyframeZones({
  keyframes,
  filledKeyframes,
  onClearKeyframe,
  onPickAt,
  onMoveKeyframe,
}: SceneFlowKeyframeZonesProps) {
  const filledIndices = keyframes.map((asset, idx) => (asset !== null ? idx : -1)).filter((idx) => idx !== -1);
  const firstFilledIdx = filledIndices[0] ?? -1;
  const lastFilledIdx = filledIndices[filledIndices.length - 1] ?? -1;
  return (
    <div className="p-4 sm:p-6 space-y-5">
      <SectionLabel title="Keyframes" hint={`${filledKeyframes.length}/6 - minimum 2 required to generate`} />

      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-6 md:gap-x-5 md:gap-y-8">
        {keyframes.map((asset, idx) => {
          const filledOrder = filledIndices.indexOf(idx);
          const canMoveLeft = filledOrder > 0;
          const canMoveRight = filledOrder !== -1 && filledOrder < filledIndices.length - 1;
          return (
            <SceneFlowKeyframeSlot
              key={idx}
              index={idx}
              asset={asset}
              isLocked={idx > 0 && keyframes[idx - 1] === null}
              isFirstFilled={idx === firstFilledIdx}
              isLastFilled={idx === lastFilledIdx}
              canMoveLeft={canMoveLeft}
              canMoveRight={canMoveRight}
              onClear={() => onClearKeyframe(idx)}
              onTap={() => onPickAt({ kind: "image", slotIndex: idx })}
              onMoveLeft={() => {
                const prev = filledIndices[filledOrder - 1];
                if (prev !== undefined) onMoveKeyframe(idx, prev);
              }}
              onMoveRight={() => {
                const next = filledIndices[filledOrder + 1];
                if (next !== undefined) onMoveKeyframe(idx, next);
              }}
            />
          );
        })}
      </div>

      <div className="flex-shrink-0 space-y-2">
        {filledKeyframes.length > 1 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {filledKeyframes.map((_, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold tracking-widest text-muted-foreground/50 uppercase">
                  {idx === 0 ? "Start" : idx === filledKeyframes.length - 1 ? "End" : `@image${idx + 1}`}
                </span>
                {idx < filledKeyframes.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground/30" />}
              </div>
            ))}
          </div>
        )}

        {filledKeyframes.length === 0 && (
          <p className="text-xs text-muted-foreground/60">
            Tap a slot to pick an image. The first image is your START frame, the last is your END frame.
          </p>
        )}
        {filledKeyframes.length === 1 && (
          <p className="text-xs text-muted-foreground/60">
            Add one more keyframe. Two images create a simple A-to-B transition.
          </p>
        )}
        {filledKeyframes.length === 2 && (
          <p className="text-xs text-muted-foreground/60">
            Great - you have a START and END. Add more keyframes for complex, multi-scene sequences.
          </p>
        )}
        {filledKeyframes.length >= 3 && (
          <p className="text-xs text-muted-foreground/60">
            {filledKeyframes.length === 6
              ? "Maximum 6 keyframes reached. Adjust duration in the panel on the right."
              : "More keyframes create richer, more controlled cinematic sequences."}
          </p>
        )}
      </div>
    </div>
  );
}
