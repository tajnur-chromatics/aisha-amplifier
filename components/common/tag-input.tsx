import { useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TagInputProps {
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  label?: string;
  placeholder?: string;
  helperText?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Lightweight string-based tag input — Enter or blur to add, click X to remove.
 * Unlike TagInputWithBlur (emblor wrapper with Tag objects) or MultiSelectTagInput
 * (dropdown with predefined options), this handles free-text string arrays.
 */
export function TagInput({
  tags,
  onTagsChange,
  label,
  placeholder = "Add tag...",
  helperText = "Press Enter to add",
  disabled,
  className,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");

  const addTag = (value: string) => {
    const trimmed = value.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onTagsChange([...tags, trimmed]);
    }
    setInputValue("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();
      addTag(inputValue);
    }
  };

  const handleBlur = () => {
    if (inputValue.trim()) {
      addTag(inputValue);
    }
  };

  const removeTag = (tag: string) => {
    onTagsChange(tags.filter((t) => t !== tag));
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label && <p className="text-sm text-foreground">{label}</p>}
      <Input
        data-testid="tag-input"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        className="h-11 rounded-xl bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10"
      />
      {helperText && (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      )}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white dark:bg-white/10 border border-gray-200 dark:border-gray-200/10 text-sm text-primary"
            >
              {tag}
              <button
                type="button"
                data-testid={`remove-tag-${tag}`}
                onClick={() => removeTag(tag)}
                disabled={disabled}
                className="cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
