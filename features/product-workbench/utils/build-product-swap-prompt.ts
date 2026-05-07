export function buildProductSwapPrompt(imageCount: number): string {
  const imageRefs = Array.from({ length: imageCount }, (_, i) => `@image${i + 1}`).join(", ");

  return `Seamlessly replace the primary focal object being showcased or held in @video1 with the new product shown in ${imageRefs}. Use the provided images to understand the complete 3D geometry, texture, branding, and material properties of the new product.

Critical constraints:
- Automatically identify the main featured object in the source video. If no obvious product is showcased, place the new product in the most natural position (e.g., in the person's hands, on the surface in front of them).
- Match the spatial footprint, scale, and 3D orientation of the original object across all frames. If the new product has a dramatically different shape or volume, prioritize physical plausibility and natural hand interaction over exact footprint matching.
- When the video shows angles not depicted in the reference images, extrapolate from the known geometry and textures. Never use a flat front-facing projection.
- Perfectly respect occlusions: if hands are holding the item or objects pass in front of it, they must remain visible and naturally interact with the new product.
- Accurately render the new product's real-world material properties (gloss, translucency, specularity) responding to the scene's actual light sources.
- Maintain the exact original lighting, dynamic shadows, and surface reflections.
- Leave the background, people, camera movement, and overall scene absolutely untouched.`;
}
