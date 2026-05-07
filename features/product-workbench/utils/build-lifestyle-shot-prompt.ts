import type { LifestyleLighting, LifestyleVibe } from "../sub-features/lifestyle-shot/types/lifestyle-shot.types";
import { MediaType } from "../types";
import { collapseBlankLines, type PromptBuilderResult } from "./prompt-builder.utils";

const VIBE_PROMPT: Record<LifestyleVibe, string> = {
  auto: "the most fitting lifestyle setting for this product - choose intelligently based on the product category, packaging, and intended audience. If the category is ambiguous, prefer a neutral home interior - it is the safest default for any product type",
  cafe: "a sun-warmed cafe table with soft pendant lighting and warm bokeh in the background",
  home: "a tasteful home interior - wooden surfaces, soft fabrics, natural depth",
  outdoor: "an outdoor natural setting with organic textures, foliage, and atmospheric depth",
  gym: "a modern gym or fitness studio with athletic textures and energetic lighting",
  office: "a clean creative workspace with minimal desk surfaces and ambient light",
  custom: "a custom lifestyle scene matching the user's direction",
};

const LIGHTING_PROMPT: Record<LifestyleLighting, string> = {
  auto: "the lighting that best flatters the product - decide based on its material, color, and the chosen scene",
  natural: "soft natural daylight from a single direction",
  golden: "warm golden-hour lighting with long natural shadows",
  "soft-indoor": "diffused soft indoor lighting with gentle falloff",
  studio: "controlled studio lighting with crisp highlights",
};

const OPEN_SCENE_VIBES: ReadonlySet<LifestyleVibe> = new Set(["outdoor", "gym"]);

export interface BuildLifestyleShotPromptInput {
  productUrl: string;
  sceneUrl?: string;
  extraUrls?: string[];
  vibe: LifestyleVibe;
  lighting: LifestyleLighting;
  direction?: string;
}

export function buildLifestyleShotPrompt({
  productUrl,
  sceneUrl,
  extraUrls = [],
  vibe,
  lighting,
  direction,
}: BuildLifestyleShotPromptInput): PromptBuilderResult {
  const hasScene = !!sceneUrl;
  const extraCount = extraUrls.length;

  const extraRefs =
    extraCount > 0 ? Array.from({ length: extraCount }, (_, i) => `@image${(hasScene ? 3 : 2) + i}`).join(", ") : "";

  const sceneLine = hasScene
    ? "@image2 is the lifestyle scene reference. Place the product naturally into this exact scene as if it had been photographed there - this scene overrides any preset vibe."
    : `Scene: ${vibe === "custom" ? "a custom lifestyle scene matching the user's direction" : VIBE_PROMPT[vibe]}.`;

  const lightingLine = hasScene
    ? "Match the scene's lighting direction, color temperature, and color balance when integrating the product."
    : `Lighting: ${LIGHTING_PROMPT[lighting]}.`;

  // Scene image always wins over preset vibe - DOF must defer to the scene shown
  const dofLine = hasScene
    ? "Use depth of field appropriate to the scene shown in @image2 - shallow for intimate settings, moderate for open environments - keeping the product in tack-sharp focus."
    : OPEN_SCENE_VIBES.has(vibe)
      ? "Use moderate depth of field - keep the product in tack-sharp focus while letting the surrounding environment fall off naturally."
      : "Use shallow depth of field - keep the product in tack-sharp focus while the surrounding environment falls off naturally.";

  const cleanedDirection = direction?.trim();

  const prompt = collapseBlankLines(`Create a single editorial lifestyle product photograph.

@image1 is the product. Preserve its exact shape, color, label artwork, proportions, surface detail, and 3D geometry with pixel-level fidelity. Do not redesign, recolor, or restyle the product. Do not regenerate small label text - copy it pixel-for-pixel from @image1.
${sceneLine}
${
  extraCount > 0
    ? `${extraRefs} provide additional product angles - use them to understand the product's full 3D form (back panel, thickness, curvature) so the single product in the output looks spatially correct from all visible angles. Do NOT composite multiple angles into the output; show only one product instance.`
    : ""
}
${lightingLine}

Cast realistic, physically accurate shadows and reflections from the product onto adjacent surfaces. Ensure a grounded contact shadow directly beneath the product - it must not appear to float or levitate above any surface. The product should appear at a natural, proportional scale for the scene - neither exaggerated nor diminished.

${dofLine}

Composition: product is the unmistakable focal point, occupying roughly 40-60% of the frame, placed using rule of thirds or centered with intentional negative space.

No faces and no full bodies in the frame. Hands or partial limbs naturally interacting with the product are welcome when it serves the product (e.g. holding, applying, wearing) - otherwise leave the scene unoccupied.

Editorial Kinfolk-magazine aesthetic - refined, intentional, lived-in. Photorealistic only.
${
  cleanedDirection
    ? `\nAdditional user direction: ${cleanedDirection}. Follow this while preserving all other constraints above; if it conflicts with the product-fidelity or no-text rules, the rules above win.`
    : ""
}

No extraneous text, AI-generated captions, watermarks, or UI overlays in the frame. Do not add any text or logos that are not already on the product itself.`);

  // References order MUST match @imageN numbering above:
  // @image1 = product, @image2 = scene (if present), then extras (@image3+).
  const references = [
    { type: MediaType.Image, url: productUrl },
    ...(sceneUrl ? [{ type: MediaType.Image, url: sceneUrl }] : []),
    ...extraUrls.map((url) => ({ type: MediaType.Image, url })),
  ];

  return { prompt, references };
}
