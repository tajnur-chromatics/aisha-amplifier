import type { ReferenceItem } from "@/app/(private)/(brand)/brands/[brandId]/product-workbench/[workbenchId]/jobs/new/page";
import { MediaType } from "@/features/product-workbench/types";

/**
 * Extra padding for textarea to match chip rendering alignment
 * Adjust this value to fine-tune cursor position relative to highlighted text
 * Positive value adds padding, negative reduces it
 */
export const TEXTAREA_EXTRA_PADDING_RIGHT = "0px";

/**
 * Spacing after reference chips (adjust to fine-tune cursor alignment)
 * Use CSS class name for proper spacing
 */
export const REFERENCE_CHIP_SPACING_CLASS = "";

/**
 * Expand shorthand references in prompt text
 * @i1 -> @image1, @v1 -> @video1, F@i1 -> @image1 as FIRST FRAME, L@i1 -> @image1 as LAST FRAME
 */
export function expandReferenceShorthand(text: string, references: ReferenceItem[]): string {
  let result = text;

  // Expand @i# -> @image# (regular reference)
  result = result.replace(/@i(\d+)/g, (match, num) => {
    const imageIndex = parseInt(num, 10);
    const imageRefs = references.filter((r) => r.type === MediaType.Image);
    if (imageIndex >= 1 && imageIndex <= imageRefs.length) {
      return `@image${imageIndex}`;
    }
    return match; // Keep as-is if invalid
  });

  // Expand @v# -> @video# (regular reference)
  result = result.replace(/@v(\d+)/g, (match, num) => {
    const videoIndex = parseInt(num, 10);
    const videoRefs = references.filter((r) => r.type === MediaType.Video);
    if (videoIndex >= 1 && videoIndex <= videoRefs.length) {
      return `@video${videoIndex}`;
    }
    return match; // Keep as-is if invalid
  });

  // Expand F@i# -> @image# as FIRST FRAME (for textarea value)
  result = result.replace(/F@i(\d+)/g, (match, num) => {
    const imageIndex = parseInt(num, 10);
    const imageRefs = references.filter((r) => r.type === MediaType.Image);
    if (imageIndex >= 1 && imageIndex <= imageRefs.length) {
      return `@image${imageIndex} as FIRST FRAME`;
    }
    return match;
  });

  // Expand L@i# -> @image# as LAST FRAME (for textarea value)
  result = result.replace(/L@i(\d+)/g, (match, num) => {
    const imageIndex = parseInt(num, 10);
    const imageRefs = references.filter((r) => r.type === MediaType.Image);
    if (imageIndex >= 1 && imageIndex <= imageRefs.length) {
      return `@image${imageIndex} as LAST FRAME`;
    }
    return match;
  });

  // Expand F@image# -> @image# as FIRST FRAME (for textarea value)
  result = result.replace(/F@image(\d+)/g, (match, num) => {
    const imageIndex = parseInt(num, 10);
    const imageRefs = references.filter((r) => r.type === MediaType.Image);
    if (imageIndex >= 1 && imageIndex <= imageRefs.length) {
      return `@image${imageIndex} as FIRST FRAME`;
    }
    return match;
  });

  // Expand L@image# -> @image# as LAST FRAME (for textarea value)
  result = result.replace(/L@image(\d+)/g, (match, num) => {
    const imageIndex = parseInt(num, 10);
    const imageRefs = references.filter((r) => r.type === MediaType.Image);
    if (imageIndex >= 1 && imageIndex <= imageRefs.length) {
      return `@image${imageIndex} as LAST FRAME`;
    }
    return match;
  });

  // Expand F@v# -> F@video# (invalid - videos can't be frames, keep as-is)
  result = result.replace(/F@v(\d+)/g, (match) => {
    return match;
  });

  // Expand L@v# -> L@video# (invalid - videos can't be frames, keep as-is)
  result = result.replace(/L@v(\d+)/g, (match) => {
    return match;
  });

  return result;
}

/**
 * Parse frame assignments from expanded prompt text
 * Returns { firstFrameUrl, lastFrameUrl } based on @image# as FIRST FRAME / LAST FRAME patterns
 */
export function parseFrameAssignments(
  text: string,
  references: ReferenceItem[],
): { firstFrameUrl?: string; lastFrameUrl?: string } {
  const expanded = expandReferenceShorthand(text, references);

  let firstFrameUrl: string | undefined;
  let lastFrameUrl: string | undefined;

  // Parse @image# as FIRST FRAME patterns
  const firstFrameMatches = expanded.match(/@image(\d+) as FIRST FRAME/g) || [];
  for (const match of firstFrameMatches) {
    const num = match.match(/@image(\d+)/)?.[1];
    if (num) {
      const index = parseInt(num, 10) - 1;
      const imageRefs = references.filter((ref) => ref.type === MediaType.Image);
      const ref = imageRefs[index];

      if (ref && ref.type === MediaType.Image) {
        firstFrameUrl = ref.url;
        break;
      }
    }
  }

  // Parse @image# as LAST FRAME patterns
  const lastFrameMatches = expanded.match(/@image(\d+) as LAST FRAME/g) || [];
  for (const match of lastFrameMatches) {
    const num = match.match(/@image(\d+)/)?.[1];
    if (num) {
      const index = parseInt(num, 10) - 1;
      const imageRefs = references.filter((ref) => ref.type === MediaType.Image);
      const ref = imageRefs[index];

      if (ref && ref.type === MediaType.Image) {
        lastFrameUrl = ref.url;
        break;
      }
    }
  }

  return { firstFrameUrl, lastFrameUrl };
}

/**
 * Check if a keyword pattern is valid for highlighting
 */
export function isValidFramePattern(pattern: string, references: ReferenceItem[]): boolean {
  // F@ or L@ followed by image/video reference
  const match = pattern.match(/^[FL]@(image|video)(\d+)$/);
  if (!match) return false;

  const [, type, num] = match;
  const index = parseInt(num, 10) - 1;

  // Videos cannot be used as frames
  if (type === "video") return false;

  // Check if the reference exists
  const imageRefs = references.filter((r) => r.type === MediaType.Image);
  return index >= 0 && index < imageRefs.length;
}

/**
 * Check if a reference tag is valid (i.e., the index exists in references)
 */
export function isValidReferenceTag(tag: string, references: ReferenceItem[]): boolean {
  // Match @image1, @video1, @i1, @v1 patterns
  const match = tag.match(/^@(image|video|i|v)(\d+)$/);
  if (!match) return false;

  const [, type, num] = match;
  const index = parseInt(num, 10) - 1;

  // Determine the actual media type
  let mediaType: MediaType;
  if (type === "image" || type === "i") {
    mediaType = MediaType.Image;
  } else {
    mediaType = MediaType.Video;
  }

  // Filter references by media type
  const typeRefs = references.filter((ref) => ref.type === mediaType);

  // Check if index is within bounds
  return index >= 0 && index < typeRefs.length;
}

/**
 * Render highlighted prompt text with references only (no frame annotation highlighting)
 * Textarea shows full expanded text (@image1 as FIRST FRAME)
 * Div highlights only the @image1 / @video1 part, rest is plain text
 */
export function renderPromptWithHighlights(text: string, references: ReferenceItem[]): React.ReactNode[] {
  // Expand shorthand to full form (@image1 as FIRST FRAME) - this is what textarea shows
  const expanded = expandReferenceShorthand(text, references);

  const parts: React.ReactNode[] = [];

  // Split by frame annotations to isolate the reference part for highlighting
  // Pattern captures: @image# + whitespace + "as FIRST/LAST FRAME"
  // IMPORTANT: whitespace is captured in group 2 to preserve it in output
  const frameRegex = /(@image\d+)(\s+as (?:FIRST|LAST) FRAME)/g;
  let lastIndex = 0;
  let frameMatch;

  while ((frameMatch = frameRegex.exec(expanded)) !== null) {
    // Text before this frame assignment
    if (frameMatch.index > lastIndex) {
      const beforeText = expanded.slice(lastIndex, frameMatch.index);
      parts.push(...renderRegularReferences(beforeText, references));
    }

    // Highlight just the @image# part
    const refText = frameMatch[1]; // @image1
    const annotationText = frameMatch[2]; // " as FIRST FRAME" or " as LAST FRAME" (includes leading space)

    const isValid = isValidReferenceTag(refText, references);

    if (isValid) {
      parts.push(
        <mark key={`ref-${frameMatch.index}`} className="rounded bg-primary/20 text-primary not-italic">
          {refText}
        </mark>,
      );
    } else {
      parts.push(
        <span key={`ref-${frameMatch.index}`} className="text-muted-foreground/50">
          {refText}
        </span>,
      );
    }

    // Plain text for the annotation (includes leading whitespace)
    parts.push(<span key={`annot-${frameMatch.index}`}>{annotationText}</span>);

    lastIndex = frameMatch.index + frameMatch[0].length;
  }

  // Remaining text after last frame assignment
  if (lastIndex < expanded.length) {
    const afterText = expanded.slice(lastIndex);
    parts.push(...renderRegularReferences(afterText, references));
  }

  // If no frame assignments found, just render regular references
  if (parts.length === 0) {
    return renderRegularReferences(expanded, references);
  }

  return parts;
}

/**
 * Render regular references (non-frame) with highlighting
 */
function renderRegularReferences(text: string, references: ReferenceItem[]): React.ReactNode[] {
  const refPattern = /@(image|video|i|v)(\d+)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = refPattern.exec(text)) !== null) {
    const [, type, num] = match;
    const refText = `@${type}${num}`;
    const isValid = isValidReferenceTag(refText, references);

    if (match.index > lastIndex) {
      parts.push(<span key={`text-${lastIndex}`}>{text.slice(lastIndex, match.index)}</span>);
    }

    if (isValid) {
      parts.push(
        <mark key={`ref-${match.index}`} className="rounded bg-primary/20 text-primary not-italic">
          {refText}
        </mark>,
      );
    } else {
      parts.push(
        <span key={`ref-${match.index}`} className="text-muted-foreground/50">
          {refText}
        </span>,
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(<span key={`text-${lastIndex}`}>{text.slice(lastIndex)}</span>);
  }

  return parts;
}
