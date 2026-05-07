import { Suspense } from "react";
import { ContentHubFeedContainer } from "@/features/content-hub/components/containers/content-hub-feed-container";

// Suspense is required because ContentHubFeedContainer uses useSearchParams().
// Without it, Next.js 15 opts the entire route into dynamic rendering and can
// suspend at the layout level, causing the header + content to flash white.
export default function ContentHubFeedPage() {
  return (
    <Suspense>
      <ContentHubFeedContainer />
    </Suspense>
  );
}
