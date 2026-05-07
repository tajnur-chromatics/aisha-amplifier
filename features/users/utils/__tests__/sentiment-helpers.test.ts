/**
 * Sentiment Helper Tests
 *
 * Why this matters:
 * - parseSentimentAnalysis validates JSON from the backend with specific
 *   required fields. If the backend changes the shape and this doesn't
 *   catch it, the whole user profile analytics section crashes.
 * - getEngagementPercentage extracts numbers from strings like "68%".
 *   If the regex fails, engagement shows as 0% for everyone.
 * - getEngagementVariant drives badge colors (green/default/gray).
 *   Wrong thresholds = misleading visual indicators.
 * - formatLocationsCompact truncates with "+N more". If broken,
 *   users see 50 locations crammed into a tiny card.
 */
import {
  formatAudienceCompact,
  formatLocationsCompact,
  formatLocationsDetailed,
  formatPostingTimes,
  formatPostingTimesDetailed,
  formatTrendScore,
  getEngagementPercentage,
  getEngagementVariant,
  parseSentimentAnalysis,
} from "../sentiment-helpers";

describe("parseSentimentAnalysis", () => {
  const validJSON = JSON.stringify({
    probable_engagement: "68%",
    trend_prediction_score: 0.75,
    best_posting_time: ["9:00 AM", "2:00 PM"],
    audience: {
      location_preference: ["USA", "UK"],
      age_range: "25-45",
      gender_focus: ["All"],
    },
  });

  it("parses valid sentiment JSON", () => {
    const result = parseSentimentAnalysis(validJSON);
    expect(result).not.toBeNull();
    expect(result?.probable_engagement).toBe("68%");
    expect(result?.trend_prediction_score).toBe(0.75);
  });

  it("returns null for undefined input", () => {
    expect(parseSentimentAnalysis(undefined)).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(parseSentimentAnalysis("")).toBeNull();
  });

  it("returns null for invalid JSON", () => {
    expect(parseSentimentAnalysis("{broken")).toBeNull();
  });

  it("returns null when required fields are missing", () => {
    // Missing probable_engagement
    const incomplete = JSON.stringify({
      trend_prediction_score: 0.5,
      best_posting_time: [],
      audience: { location_preference: [], age_range: "", gender_focus: [] },
    });
    expect(parseSentimentAnalysis(incomplete)).toBeNull();
  });

  it("returns null when trend_prediction_score is not a number", () => {
    const wrong = JSON.stringify({
      probable_engagement: "50%",
      trend_prediction_score: "high",
      best_posting_time: [],
      audience: { location_preference: [], age_range: "", gender_focus: [] },
    });
    expect(parseSentimentAnalysis(wrong)).toBeNull();
  });

  it("returns null when best_posting_time is not an array", () => {
    const wrong = JSON.stringify({
      probable_engagement: "50%",
      trend_prediction_score: 0.5,
      best_posting_time: "9:00 AM",
      audience: { location_preference: [], age_range: "", gender_focus: [] },
    });
    expect(parseSentimentAnalysis(wrong)).toBeNull();
  });
});

describe("getEngagementPercentage", () => {
  it("extracts number from percentage string", () => {
    expect(getEngagementPercentage("68%")).toBe(68);
    expect(getEngagementPercentage("100%")).toBe(100);
    expect(getEngagementPercentage("5%")).toBe(5);
  });

  it("extracts first number from complex strings", () => {
    expect(getEngagementPercentage("about 45% engaged")).toBe(45);
  });

  it("returns 0 when no number is found", () => {
    expect(getEngagementPercentage("high")).toBe(0);
    expect(getEngagementPercentage("")).toBe(0);
  });
});

describe("getEngagementVariant", () => {
  it("returns 'success' for >= 70%", () => {
    expect(getEngagementVariant("70%")).toBe("success");
    expect(getEngagementVariant("95%")).toBe("success");
  });

  it("returns 'default' for 40-69%", () => {
    expect(getEngagementVariant("40%")).toBe("default");
    expect(getEngagementVariant("69%")).toBe("default");
  });

  it("returns 'secondary' for < 40%", () => {
    expect(getEngagementVariant("39%")).toBe("secondary");
    expect(getEngagementVariant("0%")).toBe("secondary");
  });
});

describe("formatPostingTimes", () => {
  it("shows first 2 times for compact display", () => {
    const result = formatPostingTimes(["9:00 AM", "2:00 PM", "6:00 PM"]);
    expect(result).toBe("9:00 AM, 2:00 PM");
  });

  it("returns 'No data' for empty array", () => {
    expect(formatPostingTimes([])).toBe("No data");
  });

  it("returns 'No data' for null/undefined", () => {
    expect(formatPostingTimes(null as unknown as string[])).toBe("No data");
  });
});

describe("formatPostingTimesDetailed", () => {
  it("shows all times", () => {
    const result = formatPostingTimesDetailed(["9:00 AM", "2:00 PM", "6:00 PM"]);
    expect(result).toBe("9:00 AM, 2:00 PM, 6:00 PM");
  });

  it("returns fallback for empty array", () => {
    expect(formatPostingTimesDetailed([])).toBe("No data available");
  });
});

describe("formatAudienceCompact", () => {
  it("combines age range and gender focus", () => {
    const result = formatAudienceCompact({
      location_preference: [],
      age_range: "25-45",
      gender_focus: ["Female", "Male"],
    });
    expect(result).toBe("25-45 yrs • Female, Male");
  });

  it("shows only age range when no gender focus", () => {
    const result = formatAudienceCompact({
      location_preference: [],
      age_range: "18-35",
      gender_focus: [],
    });
    expect(result).toBe("18-35 yrs");
  });

  it("returns 'No data' when both are empty", () => {
    const result = formatAudienceCompact({
      location_preference: [],
      age_range: "",
      gender_focus: [],
    });
    expect(result).toBe("No data");
  });
});

describe("formatLocationsCompact", () => {
  it("shows max 2 locations with overflow count", () => {
    const result = formatLocationsCompact(["USA", "UK", "Canada", "Germany"]);
    expect(result).toBe("USA, UK +2 more");
  });

  it("shows all locations when 2 or fewer", () => {
    expect(formatLocationsCompact(["USA", "UK"])).toBe("USA, UK");
    expect(formatLocationsCompact(["USA"])).toBe("USA");
  });

  it("returns fallback for empty array", () => {
    expect(formatLocationsCompact([])).toBe("No location data");
  });
});

describe("formatLocationsDetailed", () => {
  it("shows all locations", () => {
    const result = formatLocationsDetailed(["USA", "UK", "Canada"]);
    expect(result).toBe("USA, UK, Canada");
  });

  it("returns fallback for empty array", () => {
    expect(formatLocationsDetailed([])).toBe("No location data available");
  });
});

describe("formatTrendScore", () => {
  it("converts 0-1 score to percentage", () => {
    expect(formatTrendScore(0.75)).toBe("75%");
    expect(formatTrendScore(1)).toBe("100%");
    expect(formatTrendScore(0)).toBe("0%");
  });

  it("rounds to nearest integer", () => {
    expect(formatTrendScore(0.666)).toBe("67%");
    expect(formatTrendScore(0.333)).toBe("33%");
  });
});
