import type { ProductWorkbenchGenerationReference } from "../types";

/**
 * Image-type prompt builders return both the prompt text AND the references
 * array together, so the @imageN numbering inside the prompt cannot drift
 * from the references[] order submitted to the API. The caller never builds
 * the references array manually — it always comes from the same builder
 * that produced the prompt.
 */
export interface PromptBuilderResult {
  prompt: string;
  references: ProductWorkbenchGenerationReference[];
}

/**
 * Collapses 3+ consecutive newlines into double newlines and trims edges.
 * Conditional template literals leave blank-line residue when optional
 * inputs are absent; the residue can cause models to treat sections as
 * more independent than intended and makes prompt diffs noisy.
 */
export function collapseBlankLines(prompt: string): string {
  return prompt.replace(/\n{3,}/g, "\n\n").trim();
}
