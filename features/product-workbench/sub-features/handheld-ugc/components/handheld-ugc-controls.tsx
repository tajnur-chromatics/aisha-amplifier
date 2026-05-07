"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FieldLabel } from "../../shared";
import {
  parseUgcComposition,
  parseUgcSetting,
  parseUgcSkinTone,
  UGC_COMPOSITIONS,
  UGC_SETTINGS,
  UGC_SKIN_TONES,
  type UgcComposition,
  type UgcSetting,
  type UgcSkinTone,
} from "../types/handheld-ugc.types";

interface HandheldUgcControlsProps {
  setting: UgcSetting;
  setSetting: (v: UgcSetting) => void;
  skinTone: UgcSkinTone;
  setSkinTone: (v: UgcSkinTone) => void;
  composition: UgcComposition;
  setComposition: (v: UgcComposition) => void;
  direction: string;
  setDirection: (v: string) => void;
}

export function HandheldUgcControls({
  setting,
  setSetting,
  skinTone,
  setSkinTone,
  composition,
  setComposition,
  direction,
  setDirection,
}: HandheldUgcControlsProps) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-shrink-0 px-5 py-4 border-b space-y-4">
        <div className="space-y-2">
          <FieldLabel
            title="Environment"
            hint="The real-world backdrop around the hand."
            htmlFor="ugc-setting-select"
            help={
              <>
                <p>Where the photo is taken. Real-world settings only.</p>
                <p className="mt-2">
                  <span className="font-semibold">Auto</span> picks a backdrop that fits your product. Pick a preset to
                  lock it. <span className="font-semibold">Custom</span> uses the reference image you dropped (if any).
                </p>
                <p className="mt-2 text-muted-foreground">
                  Dropping a Hand or Setting Reference always wins over this.
                </p>
              </>
            }
          />
          <Select value={setting} onValueChange={(v) => setSetting(parseUgcSetting(v))}>
            <SelectTrigger id="ugc-setting-select" className="w-full h-9 text-sm" data-testid="ugc-setting-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {UGC_SETTINGS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <FieldLabel
            title="Composition"
            hint="How the hand and product are framed."
            htmlFor="ugc-composition-select"
            help={
              <>
                <p>The framing of the shot.</p>
                <p className="mt-2">
                  <span className="font-semibold">Close-up</span> fills the frame with the hand and product, like an
                  arm's-length selfie. <span className="font-semibold">Wide</span> backs up to show the surroundings.{" "}
                  <span className="font-semibold">Flatlay</span> is a top-down shot of the product on a surface with the
                  hand entering from one side.
                </p>
                <p className="mt-2 text-muted-foreground">
                  Auto picks based on product silhouette: slim &rarr; close-up, flat &rarr; flatlay, with-context &rarr;
                  wide.
                </p>
              </>
            }
          />
          <Select value={composition} onValueChange={(v) => setComposition(parseUgcComposition(v))}>
            <SelectTrigger
              id="ugc-composition-select"
              className="w-full h-9 text-sm"
              data-testid="ugc-composition-select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {UGC_COMPOSITIONS.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <FieldLabel
            title="Hand Skin Tone"
            hint="Skin tone of the model's hand."
            htmlFor="ugc-skin-select"
            help={
              <>
                <p>Controls the skin tone of the hand holding your product.</p>
                <p className="mt-2">
                  <span className="font-semibold">Auto</span> picks a representative tone for your brand audience. Pick
                  a specific tone if you need to match an existing campaign.
                </p>
                <p className="mt-2 text-muted-foreground">No faces are ever shown. Hand and forearm only.</p>
              </>
            }
          />
          <Select value={skinTone} onValueChange={(v) => setSkinTone(parseUgcSkinTone(v))}>
            <SelectTrigger id="ugc-skin-select" className="w-full h-9 text-sm" data-testid="ugc-skin-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {UGC_SKIN_TONES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col p-5 gap-2.5">
        <FieldLabel
          title="Direction"
          hint="Anything specific? Grip, angle, lighting."
          optional
          htmlFor="ugc-direction-input"
          help={
            <>
              <p>Free-form notes that ride along with the prompt.</p>
              <p className="mt-2">
                Use for things the presets don't cover. Example: "fingers gripping the cap from the side" or "soft
                window glare on the right edge".
              </p>
              <p className="mt-2 text-muted-foreground">
                Direction can't override hand anatomy or product fidelity rules.
              </p>
            </>
          }
        />
        <div className="flex-1 min-h-0">
          <Textarea
            id="ugc-direction-input"
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            placeholder="e.g. fingers gripping the cap, soft window glare on the side"
            className="h-full resize-none text-sm leading-relaxed bg-muted dark:bg-white/10"
            data-testid="ugc-direction-input"
          />
        </div>
      </div>
    </div>
  );
}
