import { SentimentAnalysis } from "../types";

/**
 * Safely parse sentimentAnalysisJson string to SentimentAnalysis object
 */
export function parseSentimentAnalysis(
  json: string | undefined
): SentimentAnalysis | null {
  if (!json) return null;

  try {
    const parsed = JSON.parse(json);

    // Validate required fields
    if (
      !parsed.probable_engagement ||
      typeof parsed.trend_prediction_score !== "number" ||
      !Array.isArray(parsed.best_posting_time) ||
      !parsed.audience
    ) {
      return null;
    }

    return parsed as SentimentAnalysis;
  } catch (error) {
    console.warn("Failed to parse sentiment analysis JSON:", error);
    return null;
  }
}

/**
 * Extract numeric engagement percentage from string (e.g., "68%" -> 68)
 */
export function getEngagementPercentage(engagementString: string): number {
  const match = engagementString.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

/**
 * Determine badge variant based on engagement percentage
 */
export function getEngagementVariant(
  engagementString: string
): "success" | "default" | "secondary" {
  const percentage = getEngagementPercentage(engagementString);

  if (percentage >= 70) return "success";
  if (percentage >= 40) return "default";
  return "secondary";
}

/**
 * Format posting times for display (compact version)
 */
export function formatPostingTimes(times: string[]): string {
  if (!times || times.length === 0) return "No data";

  // Take first 2 times to keep it compact
  const displayTimes = times.slice(0, 2);

  return displayTimes.join(", ");
}

/**
 * Format posting times for detailed view (all times)
 */
export function formatPostingTimesDetailed(times: string[]): string {
  if (!times || times.length === 0) return "No data available";

  return times.join(", ");
}

/**
 * Format audience info for compact display
 */
export function formatAudienceCompact(audience: SentimentAnalysis["audience"]): string {
  const parts: string[] = [];

  if (audience.age_range) {
    parts.push(`${audience.age_range} yrs`);
  }

  if (audience.gender_focus && audience.gender_focus.length > 0) {
    parts.push(audience.gender_focus.join(", "));
  }

  return parts.join(" • ") || "No data";
}

/**
 * Format locations for compact display (max 2 locations)
 */
export function formatLocationsCompact(locations: string[]): string {
  if (!locations || locations.length === 0) return "No location data";

  const displayLocations = locations.slice(0, 2);
  const remaining = locations.length - displayLocations.length;

  let result = displayLocations.join(", ");
  if (remaining > 0) {
    result += ` +${remaining} more`;
  }

  return result;
}

/**
 * Format locations for detailed view (all locations)
 */
export function formatLocationsDetailed(locations: string[]): string {
  if (!locations || locations.length === 0) return "No location data available";

  return locations.join(", ");
}

/**
 * Format trend score as percentage
 */
export function formatTrendScore(score: number): string {
  return `${(score * 100).toFixed(0)}%`;
}
