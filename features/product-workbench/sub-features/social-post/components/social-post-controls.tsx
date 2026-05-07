"use client";

import { Sparkles } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FieldLabel } from "../../shared";
import {
  parseSocialPostPlatform,
  parseSocialPostStyle,
  platformOption,
  SOCIAL_POST_PLATFORMS,
  SOCIAL_POST_STYLES,
  type SocialPostPlatform,
  type SocialPostStyle,
} from "../types/social-post.types";

interface SocialPostControlsProps {
  platform: SocialPostPlatform;
  onPlatformChange: (v: SocialPostPlatform) => void;
  style: SocialPostStyle;
  setStyle: (v: SocialPostStyle) => void;
  direction: string;
  setDirection: (v: string) => void;
  sourceAspect: number | null;
  autoMatched: boolean;
}

function formatAspect(ratio: number): string {
  if (Math.abs(ratio - 1) < 0.01) return "1:1";
  if (ratio > 1) return `${ratio.toFixed(2)}:1`;
  return `1:${(1 / ratio).toFixed(2)}`;
}

export function SocialPostControls({
  platform,
  onPlatformChange,
  style,
  setStyle,
  direction,
  setDirection,
  sourceAspect,
  autoMatched,
}: SocialPostControlsProps) {
  const current = platformOption(platform);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-shrink-0 px-5 py-4 border-b space-y-4">
        <div className="space-y-2">
          <FieldLabel
            title="Platform"
            hint="Sets the aspect ratio for the ad."
            htmlFor="social-platform-select"
            help={
              <>
                <p>Different platforms expect different aspect ratios:</p>
                <ul className="mt-2 space-y-1 list-disc list-inside text-muted-foreground">
                  <li>Instagram feed: 1:1 square</li>
                  <li>Instagram Story: 9:16 vertical</li>
                  <li>Facebook / LinkedIn feed: 1.91:1 landscape</li>
                  <li>Pinterest pin: 2:3 tall portrait</li>
                </ul>
                <p className="mt-2">
                  We auto-match the closest one to your product image's natural shape. Override anytime - auto-match
                  stops once you change it manually.
                </p>
              </>
            }
          />
          <Select value={platform} onValueChange={(v) => onPlatformChange(parseSocialPostPlatform(v))}>
            <SelectTrigger
              id="social-platform-select"
              className="w-full h-9 text-sm"
              data-testid="social-platform-select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SOCIAL_POST_PLATFORMS.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {sourceAspect != null && autoMatched && (
            <div className="flex items-start gap-1.5 text-[11px] leading-snug text-muted-foreground">
              <Sparkles className="h-3 w-3 mt-0.5 flex-shrink-0 text-orange-500" />
              <span>
                Auto-matched from your product ({formatAspect(sourceAspect)} &rarr; {current.aspectRatio}). Override
                anytime.
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <FieldLabel
            title="Ad Style"
            hint="The visual direction of the creative."
            htmlFor="social-style-select"
            help={
              <>
                <p>Picks the creative direction for the ad.</p>
                <ul className="mt-2 space-y-1 list-disc list-inside text-muted-foreground">
                  <li>
                    <span className="font-semibold text-foreground/80">Splash</span>: dynamic hero with motion (water,
                    ingredients, particles).
                  </li>
                  <li>
                    <span className="font-semibold text-foreground/80">Minimal</span>: clean color background, lots of
                    breathing room.
                  </li>
                  <li>
                    <span className="font-semibold text-foreground/80">Bold</span>: high contrast, saturated, scroll-
                    stopping.
                  </li>
                  <li>
                    <span className="font-semibold text-foreground/80">Editorial</span>: magazine spread feel.
                  </li>
                  <li>
                    <span className="font-semibold text-foreground/80">Lifestyle</span>: in-context, real-world.
                  </li>
                  <li>
                    <span className="font-semibold text-foreground/80">Luxe</span>: gold, marble, glass, premium.
                  </li>
                </ul>
                <p className="mt-2">
                  <span className="font-semibold">Auto</span> picks by category: tech &rarr; minimal/bold, fashion
                  &rarr; luxe/editorial, beauty/beverage &rarr; splash.
                </p>
              </>
            }
          />
          <Select value={style} onValueChange={(v) => setStyle(parseSocialPostStyle(v))}>
            <SelectTrigger id="social-style-select" className="w-full h-9 text-sm" data-testid="social-style-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SOCIAL_POST_STYLES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col p-5 gap-2.5">
        <FieldLabel
          title="Direction"
          hint="Anything specific? Palette, mood, season."
          optional
          htmlFor="social-direction-input"
          help={
            <>
              <p>Free-form notes that ride along with the prompt.</p>
              <p className="mt-2">
                Use for things the presets don't cover. Example: "spring color palette" or "leave space at the top for a
                headline".
              </p>
              <p className="mt-2 text-muted-foreground">
                Direction can't override product fidelity, the no-people rule, or the no-text rule.
              </p>
            </>
          }
        />
        <div className="flex-1 min-h-0">
          <Textarea
            id="social-direction-input"
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            placeholder="e.g. spring color palette, leave empty space at the top for a headline"
            className="h-full resize-none text-sm leading-relaxed bg-muted dark:bg-white/10"
            data-testid="social-direction-input"
          />
        </div>
      </div>
    </div>
  );
}
