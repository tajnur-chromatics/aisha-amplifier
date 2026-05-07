import posthog from "posthog-js";

const posthogEnabled = process.env.NODE_ENV === "production";

if (posthogEnabled) {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    defaults: "2026-01-30",
    capture_exceptions: true,
    debug: false,
    enable_heatmaps: true,
  });
}
