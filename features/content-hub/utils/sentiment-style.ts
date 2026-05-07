/**
 * Returns the Tailwind border-color classes that visually encode a
 * sentiment value on badges/pills in the content hub.
 */
export const getSentimentBorderClass = (value: string): string => {
  const normalized = value?.toLowerCase().trim() ?? "";
  if (normalized.includes("positive")) return "border-success/50 dark:border-success/30";
  if (normalized.includes("negative")) return "border-destructive/50 dark:border-destructive/30";
  if (normalized === "mixed") return "border-warning/50 dark:border-warning/30";
  return "border-muted-foreground/30 dark:border-muted-foreground/20";
};
