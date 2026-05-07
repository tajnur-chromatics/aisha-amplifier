import {
  platformOption,
  type SocialPostPlatform,
  type SocialPostStyle,
} from "../sub-features/social-post/types/social-post.types";
import { MediaType } from "../types";
import { collapseBlankLines, type PromptBuilderResult } from "./prompt-builder.utils";

const STYLE_PROMPT: Record<SocialPostStyle, string> = {
  auto: "Pick the commercial style that best fits this product's category, packaging, and likely audience. Bias toward dynamic and scroll-stopping. For technology or electronics, prefer minimal or bold. For fashion or accessories, prefer luxe or editorial. For beauty, beverages, or skincare, prefer splash. For anything ambiguous, prefer minimal - it is the safest default.",
  splash:
    "Dynamic commercial hero - product as the focal point with dramatic supporting elements appropriate to the product (e.g. water splashes, swirling ingredients, ribbon of color, floating petals, smoke, fruit slices, condensation droplets). Cinematic motion captured frozen mid-air, brand-color environment, hero lit. Think premium beauty / beverage / skincare ad.",
  minimal:
    "Minimal commercial - single product on a clean brand-color background with generous negative space, subtle gradient or paper texture, soft hero lighting. Premium and confident.",
  bold: "Bold commercial - high contrast, saturated colors, scroll-stopping color blocking, oversized product hero, energetic composition. Think loud streetwear / CPG ad.",
  editorial:
    "Editorial magazine ad - refined, intentional composition with sophisticated styling, considered props, room for headline copy. Magazine spread feel.",
  lifestyle:
    "Vibrant lifestyle commercial - product placed in an in-use real-world setting that tells a brand story, energetic, sun-warmed or atmospheric depending on the product. This is a PAID AD, not an editorial shot - emphasize bold color, dramatic lighting, and commercial energy over quiet refinement.",
  luxe: "Premium luxe commercial - gold, marble, glass, mirror, silk surfaces. Top-shelf retail feel with controlled rim lighting and rich reflections.",
};

export interface BuildSocialPostPromptInput {
  productUrl: string;
  extraUrls?: string[];
  platform: SocialPostPlatform;
  style: SocialPostStyle;
  direction?: string;
}

function aspectRatioHint(aspectRatio: string): string {
  if (aspectRatio === "9:16")
    return "Use a vertical stack composition - product anchored in the upper-middle, breathing room above and below for overlays.";
  if (aspectRatio === "1.91:1")
    return "Use a horizontal split or wide landscape composition - product offset to one side with the supporting scene flowing across.";
  if (aspectRatio === "2:3")
    return "Use a tall portrait composition - product centered with headroom above and grounding below.";
  return "Center the product with balanced negative space on all sides.";
}

export function buildSocialPostPrompt({
  productUrl,
  extraUrls = [],
  platform,
  style,
  direction,
}: BuildSocialPostPromptInput): PromptBuilderResult {
  const platformInfo = platformOption(platform);
  const extraCount = extraUrls.length;
  const extraRefs = extraCount > 0 ? Array.from({ length: extraCount }, (_, i) => `@image${2 + i}`).join(", ") : "";
  const arHint = aspectRatioHint(platformInfo.aspectRatio);
  const cleanedDirection = direction?.trim();

  const prompt =
    collapseBlankLines(`You are creating a single high-impact COMMERCIAL ADVERTISEMENT image for social media - not a product listing photo. Treat this like a paid Meta or TikTok ad: it must stop the scroll.

@image1 is the product. Preserve its exact shape, color, label artwork, proportions, and surface detail with pixel-level fidelity. Do not redesign, recolor, restyle, or relabel the product. Do not regenerate small label text - copy it pixel-for-pixel from @image1. The product is the unmovable fact; everything around it is creative.
${extraCount > 0 ? `${extraRefs} provide brand mood, color palette, or context cues. Use them as styling cues only - do NOT composite these into the output.` : ""}

Build a fully art-directed scene around the product:
- Choose a brand-coherent environment (color backdrop, surface, or scene) that reinforces the product's category and ingredients.
- Add purposeful supporting elements that imply benefit or category. Use the product's actual category to decide: e.g. water splashes for face wash, ice / fruit / condensation for beverages, cream swirls or petals for skincare, geometric light or motion blur for tech, fabric and texture for fashion. Only add elements that physically and contextually make sense for THIS specific product - never force category cues that don't belong (no water splashing on electronics, no ice around a sneaker).
- Use dramatic hero lighting with controlled highlights and rich shadows - the product should glow, not just sit.
- Ensure the product feels physically grounded or spatially integrated into the scene - cast accurate reflections or contact shadows onto the surface or backdrop. The product must not appear to float or levitate.
- Treat the product as a HERO at scale - it should dominate the composition while remaining fully visible, uncropped, and completely in frame.

Platform: ${platformInfo.label}. Compose for a strict ${platformInfo.aspectRatio} aspect ratio - the final output MUST be framed for this aspect, not a square fallback. ${arHint}

Style direction: ${STYLE_PROMPT[style]}

Reserve clear, intentional negative space (top third or bottom third of the frame) for a future headline and CTA overlay - generous enough that ad copy will sit on a clean area without colliding with the art.

No people in the frame unless the brand-mood references explicitly show them - this is a product-hero ad, the product is the subject.
${
  cleanedDirection
    ? `\nAdditional user direction: ${cleanedDirection}. Follow this while preserving all other constraints above; if it conflicts with the product-fidelity, no-people, or no-text rules, the rules above win.`
    : ""
}

Photorealistic, scroll-stopping, premium ad creative. Do NOT render any text, logos other than the product's own, captions, watermarks, fake promotional badges, "Sale" or "% OFF" bursts, "NEW" stickers, or UI overlays into the image.`);

  // References order MUST match @imageN numbering above:
  // @image1 = product, then brand-mood extras (@image2+).
  const references = [
    { type: MediaType.Image, url: productUrl },
    ...extraUrls.map((url) => ({ type: MediaType.Image, url })),
  ];

  return { prompt, references };
}
