"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FieldLabel } from "../../shared";
import {
  LIFESTYLE_LIGHTING,
  LIFESTYLE_VIBES,
  type LifestyleLighting,
  type LifestyleVibe,
  parseLifestyleLighting,
  parseLifestyleVibe,
} from "../types/lifestyle-shot.types";

interface LifestyleShotControlsProps {
  vibe: LifestyleVibe;
  setVibe: (v: LifestyleVibe) => void;
  lighting: LifestyleLighting;
  setLighting: (v: LifestyleLighting) => void;
  direction: string;
  setDirection: (v: string) => void;
}

export function LifestyleShotControls({
  vibe,
  setVibe,
  lighting,
  setLighting,
  direction,
  setDirection,
}: LifestyleShotControlsProps) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-shrink-0 px-5 py-4 border-b space-y-4">
        <div className="space-y-2">
          <FieldLabel
            title="Scene Vibe"
            hint="Where the product lives in the shot."
            htmlFor="lifestyle-vibe-select"
            help={
              <>
                <p>Picks the kind of place where this product naturally belongs.</p>
                <p className="mt-2">
                  <span className="font-semibold">Auto</span> chooses a fitting scene from your product. Pick a preset
                  to lock the setting. <span className="font-semibold">Custom</span> uses whatever you describe in
                  Direction.
                </p>
                <p className="mt-2 text-muted-foreground">
                  If you drop a Lifestyle Scene image on the canvas, it overrides this and wins.
                </p>
              </>
            }
          />
          <Select value={vibe} onValueChange={(v) => setVibe(parseLifestyleVibe(v))}>
            <SelectTrigger
              id="lifestyle-vibe-select"
              className="w-full h-9 text-sm"
              data-testid="lifestyle-vibe-select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LIFESTYLE_VIBES.map((v) => (
                <SelectItem key={v.value} value={v.value}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <FieldLabel
            title="Lighting"
            hint="Time of day and mood."
            htmlFor="lifestyle-lighting-select"
            help={
              <>
                <p>Controls the light source, direction, and color temperature.</p>
                <p className="mt-2">
                  <span className="font-semibold">Golden hour</span> is warm sunset light;{" "}
                  <span className="font-semibold">Studio</span> is crisp and controlled;{" "}
                  <span className="font-semibold">Soft indoor</span> is diffused and gentle.{" "}
                  <span className="font-semibold">Auto</span> picks what flatters the product.
                </p>
              </>
            }
          />
          <Select value={lighting} onValueChange={(v) => setLighting(parseLifestyleLighting(v))}>
            <SelectTrigger
              id="lifestyle-lighting-select"
              className="w-full h-9 text-sm"
              data-testid="lifestyle-lighting-select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LIFESTYLE_LIGHTING.map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col p-5 gap-2.5">
        <FieldLabel
          title="Direction"
          hint="Anything specific you want? Mood, props, palette."
          optional
          htmlFor="lifestyle-direction-input"
          help={
            <>
              <p>Free-form notes that ride along with the prompt.</p>
              <p className="mt-2">
                Use this for things the presets don't cover. Example: "morning steam from a coffee cup beside it" or
                "soft window light from the left, marble surface".
              </p>
              <p className="mt-2 text-muted-foreground">
                Conflicts with the product-fidelity rules are ignored. Brand stays brand.
              </p>
            </>
          }
        />
        <div className="flex-1 min-h-0">
          <Textarea
            id="lifestyle-direction-input"
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            placeholder="e.g. morning steam from a coffee cup beside it, soft window light from the left"
            className="h-full resize-none text-sm leading-relaxed bg-muted dark:bg-white/10"
            data-testid="lifestyle-direction-input"
          />
        </div>
      </div>
    </div>
  );
}
