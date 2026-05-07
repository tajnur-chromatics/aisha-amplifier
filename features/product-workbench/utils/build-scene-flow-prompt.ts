export function buildSceneFlowPrompt(imageCount: number): string {
  const imageRefs = Array.from({ length: imageCount }, (_, i) => `@image${i + 1}`).join(", ");

  return `Create a seamless, highly cinematic video sequence that flows through the keyframes provided in ${imageRefs} in exact chronological order. Treat these images as literal waypoints: you MUST start exactly on @image1 and end exactly on the final image, hitting the visual state of all intermediate images in order. Distribute pacing evenly across the transitions.

Critical constraints for motion and continuity:
- STRICT RULE: Do not use cheap pixel-morphing, crossfades, or melting effects to transition between images.
- For images within the same scene: Ensure fluid, natural character motion and temporal consistency. Simulate natural, real-time physical movement between poses or states—avoid sped-up or rushed motion just to reach the next keyframe.
- For images with significantly different environments or subjects: Use motivated, physical camera transitions to bridge the gap. Utilize rapid whip pans, fast push-ins/pull-outs, dynamic lighting sweeps, or momentary motion blur to naturally obscure and wipe the scene. Do not hallucinate random foreground objects just to create a wipe.
- Maintain strict character, object, and subject consistency across all frames, matching the features present in the reference images.
- The final result must feel like a deliberately directed, continuous shot or a hyper-stylized professional edit.
- Keep the artistic style, color grade, and resolution strictly consistent across the entire generation.`;
}
