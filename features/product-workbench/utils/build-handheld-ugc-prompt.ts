import type { UgcComposition, UgcSetting, UgcSkinTone } from "../sub-features/handheld-ugc/types/handheld-ugc.types";
import { MediaType } from "../types";
import { collapseBlankLines, type PromptBuilderResult } from "./prompt-builder.utils";

const SETTING_PROMPT: Record<UgcSetting, string> = {
  auto: "the most fitting real-world setting for this product - choose intelligently based on its category and audience. If the category is ambiguous, prefer a creator desk - it is the safest default for any handheld product",
  bathroom: "a brightly lit bathroom with a mirror - natural daylight, lived-in feel",
  outdoor: "a sunny outdoor street with soft motion in the background",
  desk: "a messy creator desk with a hint of monitor glow and stray cables",
  kitchen: "a clean home kitchen counter with daylight from a nearby window",
  cafe: "a cozy cafe table with warm bokeh from pendant lights",
  custom: "the setting shown in the provided reference image",
};

const SKIN_PROMPT: Record<UgcSkinTone, string> = {
  auto: "a natural, representative skin tone appropriate for the brand audience",
  light: "light skin tone",
  medium: "medium skin tone",
  olive: "olive skin tone",
  brown: "brown skin tone",
  dark: "dark skin tone",
};

const COMPOSITION_PROMPT: Record<UgcComposition, string> = {
  auto: "the framing that best showcases this product - for tall slim products (bottles, cans, tubes) prefer a close-up at arm's length; for flat or rectangular products (cards, pouches, palettes) prefer a top-down flatlay; for products with use-context (sneakers, watches, headphones) prefer a wider framing that shows a slice of the setting",
  closeup: "close-up at arm's length, hand and product fill ~60% of the frame",
  wide: "wider framing showing the setting around the hand and product",
  flatlay:
    "top-down flatlay, product resting flat on a surface, hand entering frame from one side lightly touching or presenting the product",
};

export interface BuildHandheldUgcPromptInput {
  productUrl: string;
  refUrl?: string;
  extraUrls?: string[];
  setting: UgcSetting;
  skinTone: UgcSkinTone;
  composition: UgcComposition;
  direction?: string;
}

export function buildHandheldUgcPrompt({
  productUrl,
  refUrl,
  extraUrls = [],
  setting,
  skinTone,
  composition,
  direction,
}: BuildHandheldUgcPromptInput): PromptBuilderResult {
  const hasRef = !!refUrl;
  const extraCount = extraUrls.length;

  const extraRefs =
    extraCount > 0 ? Array.from({ length: extraCount }, (_, i) => `@image${(hasRef ? 3 : 2) + i}`).join(", ") : "";

  const settingText =
    setting === "custom" && !hasRef ? "a custom setting as described in the user direction" : SETTING_PROMPT[setting];

  const settingLine = hasRef
    ? "Setting: draw inspiration from @image2 for the hand pose and, if visible, the environment - this reference overrides any preset setting."
    : `Setting: ${settingText}.`;

  const cleanedDirection = direction?.trim();

  const prompt = collapseBlankLines(`Create a single authentic UGC-style smartphone product photograph.

@image1 is the product. Preserve its exact shape, color, label artwork, proportions, and surface detail with pixel-level fidelity. Do not redesign, recolor, or restyle the product. Do not regenerate small label text - copy it pixel-for-pixel from @image1.
${hasRef ? "@image2 is a reference for the hand pose or environment. Use it as inspiration for posture and surroundings only - do not copy faces from it." : ""}
${
  extraCount > 0
    ? `${extraRefs} provide additional product angles - use them to understand the product's thickness, depth, and back profile so the hand grips it naturally. Do NOT composite multiple angles into the output; show only one product instance.`
    : ""
}

${settingLine}
Composition: ${COMPOSITION_PROMPT[composition]}.

Hand and forearm only - no faces, no shoulders, no full bodies. Crop the forearm naturally at the lower edge of the frame. ${SKIN_PROMPT[skinTone]}. Anatomically correct hand - exactly four fingers and one thumb (five digits total), with natural knuckle and joint articulation. Natural manicure, no rings unless the reference shows them.

The hand must grip the product naturally - fingers must make firm, physically accurate contact with the product surface. Do not merge fingers into the product, do not let them pass through it, and do not let them float just above it. The product must appear at a natural, proportional scale relative to the hand holding it - neither exaggerated nor diminished.

Smartphone-camera realism: 26mm-equivalent wide lens, slight motion-imperfect tilt, mid-saturation iPhone HDR pop, true-to-life color, the hand slightly soft, the product tack-sharp. Welcome real-world imperfections - a smudge on the mirror, a stray cable, soft window glare. Avoid posed, sterile, studio-perfect compositions.
${
  cleanedDirection
    ? `\nAdditional user direction: ${cleanedDirection}. Follow this while preserving all other constraints above; if it conflicts with the product-fidelity, hand-anatomy, or no-text rules, the rules above win.`
    : ""
}

Photorealistic only. No extraneous text, AI-generated captions, watermarks, or TikTok/Instagram UI overlays. Do not add any text or logos that are not already on the product itself.`);

  // References order MUST match @imageN numbering above:
  // @image1 = product, @image2 = ref (if present), then extras (@image3+).
  const references = [
    { type: MediaType.Image, url: productUrl },
    ...(refUrl ? [{ type: MediaType.Image, url: refUrl }] : []),
    ...extraUrls.map((url) => ({ type: MediaType.Image, url })),
  ];

  return { prompt, references };
}
