"use client";

import React, { useRef, useState } from "react";
import { TagInput, Tag, type TagInputProps } from "emblor";

/**
 * Enhanced TagInput wrapper that automatically adds tags on blur.
 * This improves UX by allowing users to simply type and click away,
 * without needing to press Enter to add tags.
 */
export function TagInputWithBlur({
  tags,
  setTags,
  onBlur,
  ...props
}: TagInputProps) {
  const inputValueRef = useRef("");
  const [resetKey, setResetKey] = useState(0);

  const handleInputChange = (value: string) => {
    inputValueRef.current = value;
  };

  // Intercept the setTags call from the library
  const handleSetTags = (newTags: React.SetStateAction<Tag[]>) => {
    // If the library added a tag (via Enter), clear our local ref so Blur doesn't add it again
    inputValueRef.current = "";

    // Pass the update to the parent's state setter
    setTags(newTags);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const trimmedValue = inputValueRef.current.trim();

    // Check if value exists and prevents adding duplicates if the tag is already in the list
    const isDuplicate = tags.some((t) => t.text === trimmedValue);

    if (trimmedValue && !isDuplicate) {
      const newTag: Tag = {
        id: `${Date.now()}-${Math.random()}`,
        text: trimmedValue,
      };

      // We use the intercepted handler here too to ensure consistency
      handleSetTags([...tags, newTag]);

      // Force component to remount to clear the visual input in the library
      setResetKey((prev) => prev + 1);
    }

    // Call original onBlur if provided
    if (onBlur) {
      onBlur(e);
    }
  };

  return (
    <TagInput
      key={resetKey}
      tags={tags}
      setTags={setTags}
      onBlur={handleBlur}
      onInputChange={handleInputChange}
      {...props}
    />
  );
}

// Re-export Tag type for convenience
export type { Tag };
