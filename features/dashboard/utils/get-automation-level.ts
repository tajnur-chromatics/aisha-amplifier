import type { AutomationLevel, AutomationStatusResponse } from "../types";

/**
 * Derives the automation level (all/partial/none) from the status response.
 * Used for green/yellow/red UI color coding.
 */
export function getAutomationLevel(status: AutomationStatusResponse | undefined): AutomationLevel {
  if (!status || status.totalPages === 0) return "none";

  const { totalPages, pagesWithAutoGenerationEnabled, pagesWithAutooPublishEnabled, pagesWithAutoReplyEnabled } =
    status;

  const allEnabled =
    pagesWithAutoGenerationEnabled === totalPages &&
    pagesWithAutooPublishEnabled === totalPages &&
    pagesWithAutoReplyEnabled === totalPages;

  if (allEnabled) return "all";

  const noneEnabled =
    pagesWithAutoGenerationEnabled === 0 && pagesWithAutooPublishEnabled === 0 && pagesWithAutoReplyEnabled === 0;

  if (noneEnabled) return "none";

  return "partial";
}
